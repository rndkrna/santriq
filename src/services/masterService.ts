import { supabase } from './supabaseClient';
import { Kelas, Asrama, User, XenditLog } from '../types/database.types';

export const masterService = {
  // --- KELAS ---
  async getKelasList(): Promise<Kelas[]> {
    const { data, error } = await supabase
      .from('kelas')
      .select('*, wali_kelas:wali_kelas_id(id, name)')
      .order('nama', { ascending: true });

    if (error) throw new Error(error.message);
    return (data as any[]) || [];
  },

  async createKelas(nama: string, waliKelasId?: string | null): Promise<void> {
    const { error } = await supabase.from('kelas').insert({
      nama,
      wali_kelas_id: waliKelasId || null,
    });
    if (error) throw new Error(error.message);
  },

  async updateKelas(id: string, nama: string, waliKelasId?: string | null): Promise<void> {
    const { error } = await supabase
      .from('kelas')
      .update({
        nama,
        wali_kelas_id: waliKelasId || null,
      })
      .eq('id', id);
    if (error) throw new Error(error.message);
  },

  async deleteKelas(id: string): Promise<void> {
    const { error } = await supabase.from('kelas').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },

  // --- ASRAMA ---
  async getAsramaList(): Promise<Asrama[]> {
    const { data, error } = await supabase
      .from('asrama')
      .select('*')
      .order('nama', { ascending: true });

    if (error) throw new Error(error.message);
    return data || [];
  },

  async createAsrama(nama: string): Promise<void> {
    const { error } = await supabase.from('asrama').insert({ nama });
    if (error) throw new Error(error.message);
  },

  async updateAsrama(id: string, nama: string): Promise<void> {
    const { error } = await supabase.from('asrama').update({ nama }).eq('id', id);
    if (error) throw new Error(error.message);
  },

  async deleteAsrama(id: string): Promise<void> {
    const { error } = await supabase.from('asrama').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },

  // --- USERS ---
  async getUsers(role?: string): Promise<User[]> {
    let query = supabase.from('users').select('*').order('name', { ascending: true });
    if (role && role !== 'Semua') {
      query = query.eq('role', role);
    }
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data as User[]) || [];
  },

  async createUser(user: {
    email: string;
    name: string;
    role: string;
    phone: string; // password
  }): Promise<void> {
    const { error } = await supabase.from('users').insert({
      email: user.email.toLowerCase().trim(),
      name: user.name.trim(),
      role: user.role,
      phone: user.phone.trim(),
    });
    if (error) throw new Error(error.message);
  },

  async updateUser(id: string, user: Partial<User>): Promise<void> {
    const payload: any = {};
    if (user.email !== undefined) payload.email = user.email.toLowerCase().trim();
    if (user.name !== undefined) payload.name = user.name.trim();
    if (user.role !== undefined) payload.role = user.role;
    if (user.phone !== undefined) payload.phone = user.phone;

    const { error } = await supabase.from('users').update(payload).eq('id', id);
    if (error) throw new Error(error.message);
  },

  async deleteUser(id: string): Promise<void> {
    const { error } = await supabase.from('users').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },

  // --- XENDIT LOGS ---
  async getXenditLogs(): Promise<XenditLog[]> {
    const { data, error } = await supabase
      .from('xendit_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) throw new Error(error.message);
    return data || [];
  },
};

