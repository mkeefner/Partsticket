// Unified Data Store: works out-of-the-box in Local Mode (localStorage)
// and seamlessly upgrades to Supabase Auth + PostgreSQL when configured in config.js

import { COMPANY_DEFAULTS, INITIAL_CATALOG, INITIAL_REPS } from './catalog-data.js';
import { round2 } from './pricing.js';

const STORAGE_KEYS = {
  CATALOG: 'fsp_catalog_v1',
  QUOTES: 'fsp_quotes_v1',
  REPS: 'fsp_reps_v1',
  SETTINGS: 'fsp_settings_v1',
  SESSION: 'fsp_session_v1',
  NEXT_QUOTE_NUM: 'fsp_next_quote_num_v1',
  SUPABASE_OVERRIDE: 'fsp_supabase_cfg_v1',
};

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, val) {
  localStorage.setItem(key, JSON.stringify(val));
}

function generateId(prefix = 'id') {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

class DataStore {
  constructor() {
    this.mode = 'local'; // 'local' | 'supabase'
    this.supabase = null;
    this.currentUser = null;
    this._ensureLocalSeed();
  }

  _ensureLocalSeed() {
    if (!localStorage.getItem(STORAGE_KEYS.CATALOG)) {
      writeJSON(STORAGE_KEYS.CATALOG, INITIAL_CATALOG);
    }
    if (!localStorage.getItem(STORAGE_KEYS.REPS)) {
      writeJSON(STORAGE_KEYS.REPS, INITIAL_REPS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
      writeJSON(STORAGE_KEYS.SETTINGS, COMPANY_DEFAULTS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.QUOTES)) {
      writeJSON(STORAGE_KEYS.QUOTES, []);
    }
    if (!localStorage.getItem(STORAGE_KEYS.NEXT_QUOTE_NUM)) {
      localStorage.setItem(STORAGE_KEYS.NEXT_QUOTE_NUM, '1001');
    }
  }

  getSupabaseConfig() {
    const override = readJSON(STORAGE_KEYS.SUPABASE_OVERRIDE, null);
    if (override?.url && override?.anonKey) {
      return { url: override.url.trim(), anonKey: override.anonKey.trim() };
    }
    const cfg = window.FLORIAN_CONFIG || {};
    if (cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY) {
      return { url: cfg.SUPABASE_URL.trim(), anonKey: cfg.SUPABASE_ANON_KEY.trim() };
    }
    return null;
  }

  saveSupabaseConfig(url, anonKey) {
    if (!url || !anonKey) {
      localStorage.removeItem(STORAGE_KEYS.SUPABASE_OVERRIDE);
    } else {
      writeJSON(STORAGE_KEYS.SUPABASE_OVERRIDE, { url: url.trim(), anonKey: anonKey.trim() });
    }
  }

  async init() {
    const cfg = this.getSupabaseConfig();
    if (cfg) {
      try {
        const { createClient } = await import(
          'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm'
        );
        this.supabase = createClient(cfg.url, cfg.anonKey);
        this.mode = 'supabase';
        const { data } = await this.supabase.auth.getSession();
        if (data?.session?.user) {
          this.currentUser = await this._loadSupabaseProfile(data.session.user);
        }
        return this.currentUser;
      } catch (err) {
        console.warn('Supabase init failed, falling back to Local Mode:', err);
        this.mode = 'local';
        this.supabase = null;
      }
    }

    // Local Mode session restore
    const sessionId = localStorage.getItem(STORAGE_KEYS.SESSION);
    if (sessionId) {
      const reps = readJSON(STORAGE_KEYS.REPS, INITIAL_REPS);
      this.currentUser = reps.find((r) => r.id === sessionId) || null;
    }
    return this.currentUser;
  }

  async _loadSupabaseProfile(authUser) {
    const { data, error } = await this.supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .single();
    if (error || !data) {
      return {
        id: authUser.id,
        name: authUser.email?.split('@')[0] || 'Sales Rep',
        title: 'Sales Representative',
        ext: '',
        direct: '',
        email: authUser.email || '',
        role: 'rep',
      };
    }
    return data;
  }

  // --- Auth ---
  async signIn(email, password) {
    const cleanEmail = (email || '').trim().toLowerCase();
    if (this.mode === 'supabase') {
      const { data, error } = await this.supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });
      if (error) throw new Error(error.message);
      this.currentUser = await this._loadSupabaseProfile(data.user);
      return this.currentUser;
    }

    const reps = readJSON(STORAGE_KEYS.REPS, INITIAL_REPS);
    const match = reps.find(
      (r) => r.email.toLowerCase() === cleanEmail && r.password === password
    );
    if (!match) {
      throw new Error('Invalid email or password.');
    }
    this.currentUser = match;
    localStorage.setItem(STORAGE_KEYS.SESSION, match.id);
    return match;
  }

  async signOut() {
    if (this.mode === 'supabase' && this.supabase) {
      await this.supabase.auth.signOut();
    }
    this.currentUser = null;
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  }

  // --- Settings ---
  async getSettings() {
    if (this.mode === 'supabase') {
      const { data } = await this.supabase
        .from('app_settings')
        .select('value')
        .eq('key', 'company')
        .single();
      return data?.value ? { ...COMPANY_DEFAULTS, ...data.value } : COMPANY_DEFAULTS;
    }
    return { ...COMPANY_DEFAULTS, ...readJSON(STORAGE_KEYS.SETTINGS, COMPANY_DEFAULTS) };
  }

  async saveSettings(settings) {
    if (this.mode === 'supabase') {
      const { error } = await this.supabase
        .from('app_settings')
        .upsert({ key: 'company', value: settings, updated_at: new Date().toISOString() });
      if (error) throw new Error(error.message);
      return settings;
    }
    writeJSON(STORAGE_KEYS.SETTINGS, settings);
    return settings;
  }

  // --- Catalog ---
  async getCatalog() {
    if (this.mode === 'supabase') {
      const { data, error } = await this.supabase
        .from('catalog_items')
        .select('*')
        .order('category', { ascending: true })
        .order('description', { ascending: true });
      if (error) throw new Error(error.message);
      return (data || []).map((row) => ({
        id: row.id,
        category: row.category,
        description: row.description,
        price: Number(row.price),
        sqft: Number(row.sqft || 0),
        weight: Number(row.weight || 0),
        active: row.active !== false,
      }));
    }
    return readJSON(STORAGE_KEYS.CATALOG, INITIAL_CATALOG);
  }

  async saveCatalogItem(item) {
    const clean = {
      id: item.id || generateId('part'),
      category: item.category || 'Clips / Screws / Caps',
      description: (item.description || '').trim(),
      price: round2(Number(item.price) || 0),
      sqft: round2(Number(item.sqft) || 0),
      weight: round2(Number(item.weight) || 0),
      active: item.active !== false,
    };

    if (this.mode === 'supabase') {
      const { error } = await this.supabase.from('catalog_items').upsert(clean);
      if (error) throw new Error(error.message);
      return clean;
    }

    const catalog = readJSON(STORAGE_KEYS.CATALOG, INITIAL_CATALOG);
    const idx = catalog.findIndex((c) => c.id === clean.id);
    if (idx >= 0) catalog[idx] = clean;
    else catalog.push(clean);
    writeJSON(STORAGE_KEYS.CATALOG, catalog);
    return clean;
  }

  async deleteCatalogItem(id) {
    if (this.mode === 'supabase') {
      const { error } = await this.supabase.from('catalog_items').delete().eq('id', id);
      if (error) throw new Error(error.message);
      return;
    }
    const catalog = readJSON(STORAGE_KEYS.CATALOG, INITIAL_CATALOG).filter((c) => c.id !== id);
    writeJSON(STORAGE_KEYS.CATALOG, catalog);
  }

  async applyBulkPriceIncrease(percent, categoryFilter = 'ALL') {
    const multiplier = 1 + Number(percent) / 100;
    const catalog = await this.getCatalog();
    const updated = catalog.map((item) => {
      if (categoryFilter === 'ALL' || item.category === categoryFilter) {
        return { ...item, price: round2(item.price * multiplier) };
      }
      return item;
    });

    if (this.mode === 'supabase') {
      const targets = updated.filter(
        (item) => categoryFilter === 'ALL' || item.category === categoryFilter
      );
      const { error } = await this.supabase.from('catalog_items').upsert(targets);
      if (error) throw new Error(error.message);
      return updated;
    }

    writeJSON(STORAGE_KEYS.CATALOG, updated);
    return updated;
  }

  // --- Reps ---
  async getReps() {
    if (this.mode === 'supabase') {
      const { data, error } = await this.supabase
        .from('profiles')
        .select('*')
        .order('name', { ascending: true });
      if (error) throw new Error(error.message);
      return data || [];
    }
    return readJSON(STORAGE_KEYS.REPS, INITIAL_REPS);
  }

  async saveRep(rep) {
    const clean = {
      id: rep.id || generateId('rep'),
      name: (rep.name || '').trim(),
      title: (rep.title || 'Sales Representative').trim(),
      ext: (rep.ext || '').trim(),
      direct: (rep.direct || '').trim(),
      email: (rep.email || '').trim(),
      role: rep.role === 'admin' ? 'admin' : 'rep',
    };

    if (this.mode === 'supabase') {
      const { error } = await this.supabase.from('profiles').upsert(clean);
      if (error) throw new Error(error.message);
      return clean;
    }

    const reps = readJSON(STORAGE_KEYS.REPS, INITIAL_REPS);
    const idx = reps.findIndex((r) => r.id === clean.id);
    if (idx >= 0) {
      clean.password = rep.password ? rep.password : reps[idx].password;
      reps[idx] = clean;
    } else {
      clean.password = rep.password || 'sales';
      reps.push(clean);
    }
    writeJSON(STORAGE_KEYS.REPS, reps);
    if (this.currentUser?.id === clean.id) {
      this.currentUser = clean;
    }
    return clean;
  }

  // --- Quotes ---
  async getQuotes() {
    if (this.mode === 'supabase') {
      const { data, error } = await this.supabase
        .from('quotes')
        .select('*')
        .order('updated_at', { ascending: false });
      if (error) throw new Error(error.message);
      return (data || []).map((row) => ({
        ...row.payload,
        id: row.id,
        quoteNumber: row.quote_number,
        status: row.status,
        repId: row.rep_id,
        updatedAt: row.updated_at,
      }));
    }
    const quotes = readJSON(STORAGE_KEYS.QUOTES, []);
    return quotes.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  }

  async saveQuote(quote) {
    const now = new Date().toISOString();

    if (this.mode === 'supabase') {
      if (quote.id) {
        const { data, error } = await this.supabase
          .from('quotes')
          .update({
            status: quote.status || 'Draft',
            customer_name: quote.shipTo?.name || '',
            orig_order_num: quote.origOrderNum || '',
            total_shipped: quote._cachedTotalShipped || 0,
            payload: quote,
            updated_at: now,
          })
          .eq('id', quote.id)
          .select()
          .single();
        if (error) throw new Error(error.message);
        return { ...quote, id: data.id, quoteNumber: data.quote_number, updatedAt: now };
      } else {
        const { data, error } = await this.supabase
          .from('quotes')
          .insert({
            rep_id: quote.repId || this.currentUser?.id,
            status: quote.status || 'Draft',
            customer_name: quote.shipTo?.name || '',
            orig_order_num: quote.origOrderNum || '',
            total_shipped: quote._cachedTotalShipped || 0,
            payload: quote,
            updated_at: now,
          })
          .select()
          .single();
        if (error) throw new Error(error.message);
        return { ...quote, id: data.id, quoteNumber: data.quote_number, updatedAt: now };
      }
    }

    // Local mode auto-incrementing Quote #
    const quotes = readJSON(STORAGE_KEYS.QUOTES, []);
    let saved = { ...quote, updatedAt: now };
    if (!saved.id) {
      saved.id = generateId('q');
      const nextNum = Number(localStorage.getItem(STORAGE_KEYS.NEXT_QUOTE_NUM) || '1001');
      saved.quoteNumber = nextNum;
      localStorage.setItem(STORAGE_KEYS.NEXT_QUOTE_NUM, String(nextNum + 1));
      saved.createdAt = now;
      quotes.unshift(saved);
    } else {
      const idx = quotes.findIndex((q) => q.id === saved.id);
      if (idx >= 0) quotes[idx] = saved;
      else quotes.unshift(saved);
    }
    writeJSON(STORAGE_KEYS.QUOTES, quotes);
    return saved;
  }

  async deleteQuote(id) {
    if (this.mode === 'supabase') {
      const { error } = await this.supabase.from('quotes').delete().eq('id', id);
      if (error) throw new Error(error.message);
      return;
    }
    const quotes = readJSON(STORAGE_KEYS.QUOTES, []).filter((q) => q.id !== id);
    writeJSON(STORAGE_KEYS.QUOTES, quotes);
  }
}

export const store = new DataStore();
