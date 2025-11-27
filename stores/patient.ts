import { defineStore } from 'pinia';

export interface PatientForm {
  id: number;
  visitDate?: string;
  session?: 'morning' | 'afternoon' | 'evening';
  [key: string]: any;
}

interface PatientState {
  list: PatientForm[];
  loading: boolean;
  error: string | null;
}

export const usePatientStore = defineStore('patient', {
  state: (): PatientState => ({
    list: [],
    loading: false,
    error: null
  }),

  actions: {
    async fetchForms() {
      this.loading = true;
      this.error = null;
      try {
        const res = await $fetch<{ success: boolean; data: PatientForm[] }>('/api/patient-forms');
        if (res.success) {
          this.list = res.data;
        } else {
          this.error = '取得問診資料失敗';
        }
      } catch (err: any) {
        this.error = err?.message ?? '取得問診資料時發生錯誤';
      } finally {
        this.loading = false;
      }
    },

    async createForm(payload: Omit<PatientForm, 'id'>) {
      this.loading = true;
      this.error = null;
      try {
        const res = await $fetch<{ success: boolean; data: PatientForm }>(
          '/api/patient-forms',
          {
            method: 'POST',
            body: payload
          }
        );
        if (res.success) {
          this.list.push(res.data);
        } else {
          this.error = '新增問診資料失敗';
        }
      } catch (err: any) {
        this.error = err?.message ?? '新增問診資料時發生錯誤';
        throw err;
      } finally {
        this.loading = false;
      }
    },

    async updateForm(id: number, payload: Partial<PatientForm>) {
      this.loading = true;
      this.error = null;
      try {
        const res = await $fetch<{ success: boolean; data: PatientForm }>(
          `/api/patient-forms/${id}`,
          {
            method: 'PUT',
            body: payload
          }
        );
        if (res.success) {
          const idx = this.list.findIndex((f) => f.id === id);
          if (idx !== -1) {
            this.list[idx] = res.data;
          }
        } else {
          this.error = '更新問診資料失敗';
        }
      } catch (err: any) {
        this.error = err?.message ?? '更新問診資料時發生錯誤';
        throw err;
      } finally {
        this.loading = false;
      }
    },

    async deleteForm(id: number) {
      this.loading = true;
      this.error = null;
      try {
        const res = await $fetch<{ success: boolean }>(
          `/api/patient-forms/${id}`,
          { method: 'DELETE' }
        );
        if (res.success) {
          this.list = this.list.filter((f) => f.id !== id);
        } else {
          this.error = '刪除問診資料失敗';
        }
      } catch (err: any) {
        this.error = err?.message ?? '刪除問診資料時發生錯誤';
        throw err;
      } finally {
        this.loading = false;
      }
    }
  }
});
