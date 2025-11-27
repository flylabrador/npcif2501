<template>
  <v-main>
    <!-- 置頂 App Bar -->
    <v-app-bar app color="primary" flat>
      <v-app-bar-title>心臟內科初診病人問診表服務系統c1</v-app-bar-title>
      <v-spacer />
      <v-btn icon="mdi-theme-light-dark" @click="toggleTheme" />
      <v-btn icon="mdi-menu" @click="drawer = !drawer" />
    </v-app-bar>

    <!-- 側邊導覽列（結構保留，之後可自行調整項目） -->
    <v-navigation-drawer app v-model="drawer" temporary>
      <v-list nav>
        <v-list-item title="首頁" to="/" />
        <v-list-item title="病人問診" to="/pat" />
        <v-list-item title="看診時段設定" to="/adm" />
      </v-list>
    </v-navigation-drawer>

    <!-- 內容區 -->
    <v-container class="py-8" max-width="900">
      <v-row justify="center">
        <v-col cols="12">
          <v-card>
            <v-card-title class="text-h6 font-weight-bold">
              看診時段設定[40]
            </v-card-title>

            <v-card-text>
              <!-- 目前設定顯示區 -->
              <div class="mb-4">
                <div
                  v-if="currentSchedule"
                  class="text-h6 font-weight-bold"
                  style="color: #d32f2f"
                >
                  {{ currentScheduleText }}
                </div>

                <v-alert
                  v-else
                  type="warning"
                  variant="tonal"
                  density="compact"
                >
                  目前尚未設定看診時段，請選擇日期與看診時段後按「確定」儲存。
                </v-alert>
              </div>

              <v-form @submit.prevent="onConfirm">
                <!-- 看診日期 -->
                <v-label class="mb-2 d-inline-block">看診日期</v-label>

                <!-- 今天以前不能選 -->
                <v-date-picker
                  v-model="visitDate"
                  color="primary"
                  show-adjacent-months
                  :min="today"
                />

                <!-- 看診時段 -->
                <v-label class="mb-2 d-inline-block mt-6">看診時段</v-label>

                <v-radio-group v-model="session" inline>
                  <v-radio label="早上診" value="morning" />
                  <v-radio label="下午診" value="afternoon" />
                  <v-radio label="夜間診" value="evening" />
                </v-radio-group>

                <!-- 按鈕列 -->
                <div class="mt-6 d-flex justify-end ga-4">
                  <v-btn
                    type="button"
                    variant="outlined"
                    color="secondary"
                    @click="onCancel"
                  >
                    取消
                  </v-btn>
                  <v-btn type="submit" color="primary" :loading="saving">
                    確定
                  </v-btn>
                </div>

                <!-- 錯誤訊息 -->
                <v-alert
                  v-if="error"
                  type="error"
                  variant="tonal"
                  class="mt-4"
                  density="compact"
                >
                  {{ error }}
                </v-alert>
              </v-form>
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </v-container>
  </v-main>
</template>

<script setup lang="ts">import { useThemeToggle } from '~/composables/useThemeToggle'

import { ref, computed, onMounted } from 'vue';
const { toggleTheme } = useThemeToggle()

const drawer = ref(false);

type SessionType = 'morning' | 'afternoon' | 'evening';

interface ClinicSchedule {
  visitDate: string; // 可能是 YYYY-MM-DD，或舊資料的完整字串
  session: SessionType;
  updatedAt?: string;
}

// ---------- 日期相關工具 ----------

// 從各種可能格式中抽出 YYYY-MM-DD
const extractDateString = (value: unknown): string | null => {
  if (!value) return null;

  // Date 物件
  if (value instanceof Date && !isNaN(value.getTime())) {
    const y = value.getFullYear();
    const m = String(value.getMonth() + 1).padStart(2, '0');
    const d = String(value.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  // 字串（包含 ISO 格式）
  const s = String(value);
  const m = s.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (m) {
    return `${m[1]}-${m[2]}-${m[3]}`;
  }
  return null;
};

// 以本地時間產生今天（YYYY-MM-DD）
const makeToday = (): string => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const today = makeToday();

// ---------- 狀態 ----------

// v-date-picker 綁定的值：只用字串或 null
const visitDate = ref<string | null>(today);

// 看診時段（單一選擇）
const session = ref<SessionType>('morning');

// 從 API 取得的唯一那一筆設定
const currentSchedule = ref<ClinicSchedule | null>(null);

const loading = ref(false);
const saving = ref(false);
const error = ref<string | null>(null);

// ---------- 顯示用映射 ----------

const sessionLabelMap: Record<SessionType, string> = {
  morning: '早上診',
  afternoon: '下午診',
  evening: '夜間診'
};

const weekdayNames = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

// 把原始字串（可能是 YYYY-MM-DD 或含 T 的 ISO）轉成 "YYYY-MM-DD (星期X)"
const formatDateWithWeekday = (raw: string): string => {
  const dateStr = extractDateString(raw);
  if (!dateStr) return raw;

  const [yStr, mStr, dStr] = dateStr.split('-');
  const y = Number(yStr);
  const m = Number(mStr);
  const d = Number(dStr);

  if ([y, m, d].some((n) => Number.isNaN(n))) return raw;

  const dt = new Date(y, m - 1, d); // 本地時間
  const weekday = weekdayNames[dt.getDay()];

  // ✅ 你要的格式：2025-11-20 (星期四)
  return `${yStr}-${mStr}-${dStr} (${weekday})`;
};

// 目前設定顯示文字：2025-11-20 (星期四) 夜間診
const currentScheduleText = computed(() => {
  if (!currentSchedule.value) return '';
  const dateLabel = formatDateWithWeekday(currentSchedule.value.visitDate);
  const sessionLabel = sessionLabelMap[currentSchedule.value.session];
  return `${dateLabel} ${sessionLabel}`;
});

// ---------- API 呼叫 ----------

// 載入唯一一筆設定
const loadSchedule = async () => {
  loading.value = true;
  error.value = null;
  try {
    const res = await $fetch<{ success: boolean; data?: ClinicSchedule }>(
      '/api/clinic-schedule'
    );
    if (res && res.success && res.data) {
      const dateOnly = extractDateString(res.data.visitDate) ?? today;
      currentSchedule.value = {
        ...res.data,
        visitDate: dateOnly
      };
      // 表單同步到目前設定
      visitDate.value = dateOnly;
      session.value = currentSchedule.value.session;
    } else {
      currentSchedule.value = null;
      visitDate.value = today;
      session.value = 'morning';
    }
  } catch (e) {
    console.error('載入看診時段失敗', e);
    error.value = '無法載入目前的看診時段設定';
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  loadSchedule();
});

// 取消：還原到目前設定，或今天早上診
const onCancel = () => {
  error.value = null;
  if (currentSchedule.value) {
    const dateOnly = extractDateString(currentSchedule.value.visitDate) ?? today;
    visitDate.value = dateOnly;
    session.value = currentSchedule.value.session;
  } else {
    visitDate.value = today;
    session.value = 'morning';
  }
};

// 確定：更新唯一一筆設定
const onConfirm = async () => {
  const dateOnly = extractDateString(visitDate.value);
  if (!dateOnly) {
    error.value = '請選擇看診日期';
    return;
  }

  // 保險檢查：禁止選今天以前的日期
  if (dateOnly < today) {
    error.value = '看診日期不可早於今天';
    return;
  }

  saving.value = true;
  error.value = null;

  try {
    const payload = {
      visitDate: dateOnly,
      session: session.value
    };

    const res = await $fetch<{ success: boolean; data: ClinicSchedule }>(
      '/api/clinic-schedule',
      {
        method: 'PUT',
        body: payload
      }
    );

    if (res && res.success && res.data) {
      const savedDate = extractDateString(res.data.visitDate) ?? dateOnly;
      currentSchedule.value = {
        ...res.data,
        visitDate: savedDate
      };
      // 同步表單
      visitDate.value = savedDate;
      session.value = currentSchedule.value.session;
    } else {
      error.value = '儲存看診時段失敗';
    }
  } catch (e) {
    console.error('儲存看診時段失敗', e);
    error.value = '儲存看診時段時發生錯誤';
  } finally {
    saving.value = false;
  }
};

// 深色主題切換（沿用你原本的做法）</script>
