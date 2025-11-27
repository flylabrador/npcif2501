<template>
  <v-main>
    <v-app-bar app color="primary" flat>
      <v-app-bar-title>心臟內科初診病人問診表服務系統c1</v-app-bar-title>
      <v-spacer />
      <v-btn icon="mdi-theme-light-dark" @click="toggleTheme" />
      <v-btn icon="mdi-menu" @click="drawer = !drawer" />
    </v-app-bar>
    <v-container class="py-6">
      <v-card elevation="2">
        <v-card-title class="text-h6 font-weight-bold">
          病患資料查詢[30]
        </v-card-title>

        <v-card-text>
          <!-- 查詢條件 -->
          <v-form @submit.prevent="onSearch">
            <v-row>
              <!-- 看診日期：日曆選擇器，可清空 -->
              <v-col cols="12" md="3">
                <v-menu
                  v-model="dateMenu"
                  :close-on-content-click="false"
                  transition="scale-transition"
                  offset-y
                >
                  <template #activator="{ props }">
                    <v-text-field
                      v-bind="props"
                      v-model="searchDate"
                      label="看診日期"
                      density="comfortable"
                      readonly
                      clearable
                      @click:clear="clearDate"
                    />
                  </template>

                  <v-card>
                    <v-date-picker
                      v-model="dateValue"
                      @update:model-value="onDateSelected"
                      show-adjacent-months
                    />
                    <v-card-actions>
                      <v-spacer></v-spacer>
                      <v-btn text @click="clearDate">清除</v-btn>
                      <v-btn text @click="dateMenu = false">關閉</v-btn>
                    </v-card-actions>
                  </v-card>
                </v-menu>
              </v-col>

              <!-- 看診時段 -->
              <v-col cols="12" md="3">
                <v-select
                  v-model="searchSession"
                  :items="sessionOptions"
                  label="看診時段"
                  density="comfortable"
                  clearable
                />
              </v-col>

              <!-- 姓名 -->
              <v-col cols="12" md="3">
                <v-text-field
                  v-model="searchName"
                  label="姓名"
                  density="comfortable"
                  clearable
                />
              </v-col>

              <!-- 看診號碼 -->
              <v-col cols="12" md="3">
                <v-text-field
                  v-model="searchVisitNumber"
                  label="看診號碼"
                  type="number"
                  density="comfortable"
                  clearable
                />
              </v-col>
            </v-row>

            <v-row justify="end" class="mt-2">
              <v-col cols="12" md="4" class="d-flex justify-end ga-2">
                <v-btn variant="outlined" color="secondary" @click="onReset">
                  清除條件
                </v-btn>
                <v-btn color="primary" type="submit"> 查詢 </v-btn>
              </v-col>
            </v-row>
          </v-form>

          <v-divider class="my-4" />

          <!-- 查詢結果 -->
          <v-alert v-if="loading" type="info" variant="tonal" class="mb-4">
            載入資料中，請稍候…
          </v-alert>

          <v-alert v-else-if="error" type="error" variant="tonal" class="mb-4">
            {{ error }}
          </v-alert>

          <v-alert
            v-else-if="filteredPatients.length === 0"
            type="warning"
            variant="tonal"
            class="mb-4"
          >
            查無符合條件的資料。
          </v-alert>

          <v-table v-else density="comfortable" hover>
            <thead>
              <tr>
                <th>ID</th>
                <th>看診日期</th>
                <th>看診時段</th>
                <th>姓名</th>
                <th>看診號碼</th>
                <th>狀態</th>
                <th>主訴摘要</th>
                <th>動作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="p in filteredPatients" :key="p.id">
                <td>{{ p.id }}</td>
                <td>{{ p.visitDate ?? "—" }}</td>
                <td>{{ sessionLabel(p.session) }}</td>
                <td>{{ p.name ?? "—" }}</td>
                <td>{{ p.visitNumber ?? "—" }}</td>
                <td>{{ p.status ?? "—" }}</td>
                <td>{{ summaryComplaints(p) }}</td>
                <td>
                  <v-btn
                    size="small"
                    variant="text"
                    color="primary"
                    class="mr-1"
                    @click="showDetail(p)"
                  >
                    明細
                  </v-btn>
                </td>
              </tr>
            </tbody>
          </v-table>

          <!-- 明細（只讀：完整欄位） -->
          <v-expand-transition>
            <v-card v-if="selectedPatient" class="mt-6" variant="outlined">
              <v-card-title class="text-h6">
                問診明細 - {{ selectedPatient?.name }} -
                {{ selectedPatient?.visitNumber }} 號
              </v-card-title>

              <v-card-text>
                <v-row>
                  <v-col cols="12" sm="3">
                    <strong>看診日期：</strong
                    >{{ selectedPatient?.visitDate ?? "—" }}
                  </v-col>
                  <v-col cols="12" sm="2">
                    <strong>看診時段：</strong
                    >{{ sessionLabel(selectedPatient?.session) }}
                  </v-col>
                  <v-col cols="12" sm="3">
                    <strong>看診狀態：</strong
                    >{{ selectedPatient?.status ?? "—" }}
                  </v-col>
                  <v-col cols="12" sm="4">
                    <strong>醫師備註：</strong
                    >{{ selectedPatient?.doctorNote ?? "—" }}
                  </v-col>
                </v-row>

                <v-divider class="my-3" />

                <div class="text-body-2">
                  <div
                    v-for="entry in visibleDetailEntries"
                    :key="entry[0]"
                    class="mb-1"
                  >
                    <strong>{{ labelOf(entry[0] as string) }}：</strong>
                    <span style="white-space: pre-line">
                      {{ formatValue(entry[1]) }}
                    </span>
                  </div>
                </div>
              </v-card-text>
            </v-card>
          </v-expand-transition>
        </v-card-text>
      </v-card>
    </v-container>
  </v-main>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { storeToRefs } from "pinia";
import { usePatientStore, type PatientForm } from "~/stores/patient";

/* 連線 / 狀態 */
const patientStore = usePatientStore();
const { list, loading, error } = storeToRefs(patientStore);

/* ====== 主訴群組（只用來做摘要） ====== */
const symptomGroups = [
  { key: "chestTightnessPain", label: "胸悶痛" },
  { key: "dyspnea", label: "呼吸喘" },
  { key: "palpitation", label: "心悸" },
  { key: "dizziness", label: "暈眩" },
  { key: "edema", label: "水腫" },
  { key: "claudication", label: "間歇性跛行(走路時下肢酸痛)" },
  { key: "hypertensionPoorControl", label: "血壓控制不良" },
  { key: "otherSymptom", label: "其他（請自行描述）" },
];

/* ====== 查詢條件狀態 ====== */
const dateMenu = ref(false);
const dateValue = ref<Date | null>(null);
const searchDate = ref<string | null>(null);
const searchSession = ref<string | null>(null);
const searchName = ref<string>("");
const searchVisitNumber = ref<string>("");

/* 看診時段選項 */
const sessionOptions = [
  { title: "早診", value: "morning" },
  { title: "午診", value: "afternoon" },
  { title: "晚診", value: "evening" },
];

const toYMD = (d: Date) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const onDateSelected = (val: any) => {
  if (!val) {
    searchDate.value = null;
    dateValue.value = null;
  } else {
    const d = Array.isArray(val) ? val[0] : val;
    const dateObj = new Date(d);
    searchDate.value = toYMD(dateObj);
    dateValue.value = dateObj;
  }
  dateMenu.value = false;
};

const clearDate = () => {
  searchDate.value = null;
  dateValue.value = null;
  dateMenu.value = false;
};

const onSearch = () => {
  // 依賴 filteredPatients，自動反應
};

const onReset = () => {
  clearDate();
  searchSession.value = null;
  searchName.value = "";
  searchVisitNumber.value = "";
  selectedPatient.value = null;
};

/* ====== 篩選後的病患清單 ====== */
const filteredPatients = computed<PatientForm[]>(() => {
  return list.value.filter((p) => {
    if (searchDate.value && p.visitDate !== searchDate.value) return false;
    if (searchSession.value && p.session !== searchSession.value) return false;
    if (
      searchName.value &&
      !String(p.name ?? "").includes(searchName.value.trim())
    )
      return false;

    if (searchVisitNumber.value) {
      const num = Number(searchVisitNumber.value);
      if (Number.isNaN(num) || p.visitNumber !== num) return false;
    }

    return true;
  });
});

function sessionLabel(s: any) {
  if (s === "morning") return "早診";
  if (s === "afternoon") return "午診";
  if (s === "evening") return "晚診";
  return "—";
}

function genderLabel(g: string | undefined) {
  if (g === "male") return "男";
  if (g === "female") return "女";
  if (g === "other") return "其他";
  return "-";
}

function summaryComplaints(f: any) {
  const labels = symptomGroups
    .filter((s) => f[s.key] === "yes")
    .map((s) => s.label);
  return labels.length ? labels.join("、") : "無";
}

/* ====== 明細顯示用：中文欄位名稱 ====== */
const fieldLabels: Record<string, string> = {
  id: "ID",
  name: "姓名",
  visitNumber: "看診號碼",
  gender: "性別",
  age: "年齡",
  heightCm: "身高",
  weightKg: "體重",
  bmi: "BMI",
  bpSys: "收縮壓",
  bpDia: "舒張壓",
  pulseRate: "心跳 / 脈搏",

  visitDate: "看診日期",
  session: "看診時段",

  chestTightnessPain: "胸悶胸痛",
  chestTightnessPainDurationValue: "胸悶胸痛-持續時間",
  chestTightnessPainDurationUnit: "胸悶胸痛-時間單位",
  chestTightnessPainFrequency: "胸悶胸痛-頻率",
  chestTightnessPainLocation: "胸悶胸痛-位置",
  chestTightnessPainSyncope: "胸悶胸痛-是否昏倒",

  dyspnea: "呼吸困難",
  dyspneaDurationValue: "呼吸困難-持續時間",
  dyspneaDurationUnit: "呼吸困難-時間單位",
  dyspneaFrequency: "呼吸困難-頻率",

  palpitation: "心悸",
  palpitationDurationValue: "心悸-持續時間",
  palpitationDurationUnit: "心悸-時間單位",
  palpitationFrequency: "心悸-頻率",
  palpitationType: "心悸-類型",

  dizziness: "頭暈",
  dizzinessDurationValue: "頭暈-持續時間",
  dizzinessDurationUnit: "頭暈-時間單位",
  dizzinessFrequency: "頭暈-頻率",
  dizzinessType: "頭暈-類型",

  edema: "下肢水腫",
  edemaDurationValue: "下肢水腫-持續時間",
  edemaDurationUnit: "下肢水腫-時間單位",
  edemaFrequency: "下肢水腫-頻率",
  edemaType: "下肢水腫-類型",

  claudication: "間歇性跛行",
  claudicationDurationValue: "間歇性跛行-持續時間",
  claudicationDurationUnit: "間歇性跛行-時間單位",
  claudicationFrequency: "間歇性跛行-頻率",

  hypertensionPoorControl: "高血壓控制不佳",
  hypertensionPoorControlDurationValue: "高血壓控制不佳-持續時間",
  hypertensionPoorControlDurationUnit: "高血壓控制不佳-時間單位",
  hypertensionPoorControlFrequency: "高血壓控制不佳-頻率",

  hypertensionRecentSys: "近期收縮壓",
  hypertensionRecentDia: "近期舒張壓",
  hypertensionMedicationAdherence: "用藥遵從性",
  hypertensionMedNames: "降壓藥物名稱",

  otherSymptom: "其他狀況",
  otherSymptomDurationValue: "其他狀況-持續時間",
  otherSymptomDurationUnit: "其他狀況-時間單位",
  otherSymptomFrequency: "其他狀況-頻率",
  otherDescription: "其他狀況描述",

  medicalHistory1: "過去病史 1",
  medicalHistory2: "過去病史2與備註",
  medicalHistory2Notes: "過去病史備註",
  medicalHistory2WithNotes: "過去病史（含備註）",

  familyHistory: "家族病史與備註",
  familyHistoryNotes: "家族病史備註",
  familyHistoryWithNotes: "家族病史（含備註）",

  opHistory: "手術史",
  surgeryName: "手術名稱",

  drugAllergy: "藥物過敏",
  allergyName: "過敏藥物名稱",

  livingStatus: "生活狀態",
  educationLevel: "教育程度",

  smokingStatus: "抽菸狀況",
  smokeYears: "抽菸年數",
  smokePerDay: "每日抽菸量",

  alcoholStatus: "飲酒狀況",
  alcoholAmountCc: "飲酒量（cc）",
  alcoholFrequencyDays: "飲酒頻率（天）",
  alcoholDrinkName: "酒的種類",

  doctorNote: "醫師備註",
  status: "狀態",
};

const labelOf = (key: string): string => fieldLabels[key] ?? key;

/* 判斷欄位是否「沒有東西」或是 none */
const isEmptyField = (value: any): boolean => {
  if (value === null || value === undefined) return true;

  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return true;
    if (trimmed === "—" || trimmed === "-") return true;
    if (trimmed.toLowerCase() === "none") return true;
    return false;
  }

  if (Array.isArray(value)) {
    return value.length === 0;
  }

  if (typeof value === "object") {
    return Object.keys(value).length === 0;
  }

  return false;
};

type DetailEntry = [string, any];

const basicKeys: string[] = [
  "name",
  "gender",
  "age",
  "heightCm",
  "weightKg",
  "bmi",
  "visitNumber",
  "visitDate",
  "session",
  "bpSys",
  "bpDia",
  "pulseRate",
];

const groupDefs: { root: string; keys: string[] }[] = [
  {
    root: "chestTightnessPain",
    keys: [
      "chestTightnessPain",
      "chestTightnessPainDurationValue",
      "chestTightnessPainDurationUnit",
      "chestTightnessPainFrequency",
      "chestTightnessPainLocation",
      "chestTightnessPainSyncope",
    ],
  },
  {
    root: "dyspnea",
    keys: [
      "dyspnea",
      "dyspneaDurationValue",
      "dyspneaDurationUnit",
      "dyspneaFrequency",
    ],
  },
  {
    root: "palpitation",
    keys: [
      "palpitation",
      "palpitationDurationValue",
      "palpitationDurationUnit",
      "palpitationFrequency",
      "palpitationType",
    ],
  },
  {
    root: "dizziness",
    keys: [
      "dizziness",
      "dizzinessDurationValue",
      "dizzinessDurationUnit",
      "dizzinessFrequency",
      "dizzinessType",
    ],
  },
  {
    root: "edema",
    keys: [
      "edema",
      "edemaDurationValue",
      "edemaDurationUnit",
      "edemaFrequency",
      "edemaType",
    ],
  },
  {
    root: "claudication",
    keys: [
      "claudication",
      "claudicationDurationValue",
      "claudicationDurationUnit",
      "claudicationFrequency",
    ],
  },
  {
    root: "hypertensionPoorControl",
    keys: [
      "hypertensionPoorControl",
      "hypertensionPoorControlDurationValue",
      "hypertensionPoorControlDurationUnit",
      "hypertensionPoorControlFrequency",
      "hypertensionRecentSys",
      "hypertensionRecentDia",
      "hypertensionMedicationAdherence",
      "hypertensionMedNames",
    ],
  },
  {
    root: "otherSymptom",
    keys: [
      "otherSymptom",
      "otherSymptomDurationValue",
      "otherSymptomDurationUnit",
      "otherSymptomFrequency",
      "otherDescription",
    ],
  },
];

const otherGroups: string[] = [
  "medicalHistory1",
  "medicalHistory2",
  "medicalHistory2Notes",
  "medicalHistory2WithNotes",
  "familyHistory",
  "familyHistoryNotes",
  "familyHistoryWithNotes",
  "opHistory",
  "surgeryName",
  "drugAllergy",
  "allergyName",
  "livingStatus",
  "educationLevel",
  "smokingStatus",
  "smokeYears",
  "smokePerDay",
  "alcoholStatus",
  "alcoholAmountCc",
  "alcoholFrequencyDays",
  "alcoholDrinkName",
  "doctorNote",
  "status",
];

const formatValue = (v: any): string => {
  if (v === null || v === undefined) return "—";
  if (Array.isArray(v)) return v.join(", ");
  if (typeof v === "object") return JSON.stringify(v);
  return String(v);
};

/* 明細：只顯示有內容的欄位，並對「含備註」欄位做特殊處理 */
const selectedPatient = ref<PatientForm | null>(null);

const visibleDetailEntries = computed<DetailEntry[]>(() => {
  if (!selectedPatient.value) return [];

  const p = selectedPatient.value as Record<string, any>;
  const result: DetailEntry[] = [];
  const used = new Set<string>();

  const addIfNotEmpty = (key: string) => {
    if (key in p && !isEmptyField(p[key])) {
      result.push([key, p[key]]);
      used.add(key);
    }
  };

  // 1. 基本欄位
  for (const key of basicKeys) addIfNotEmpty(key);

  // 2. 症狀群組
  for (const group of groupDefs) {
    const rootVal = p[group.root];

    if (
      typeof rootVal === "string" &&
      rootVal.trim().toLowerCase() === "none"
    ) {
      group.keys.forEach((k) => used.add(k));
      continue;
    }
    if (isEmptyField(rootVal)) {
      group.keys.forEach((k) => used.add(k));
      continue;
    }

    for (const key of group.keys) addIfNotEmpty(key);
  }

  // 3. 其他欄位（病史 / 家族病史備註）
  for (const key of otherGroups) {
    if (used.has(key)) continue;

    // 原始備註物件不直接顯示（會在組合欄位中處理）
    if (key === "medicalHistory2Notes" || key === "familyHistoryNotes") {
      used.add(key);
      continue;
    }

    // ⭐ 過去病史2與備註：整合 medicalHistory2 + medicalHistory2WithNotes
    if (key === "medicalHistory2") {
      const namesRaw = p.medicalHistory2;
      let names: string[] = [];

      if (Array.isArray(namesRaw)) {
        names = namesRaw;
      } else if (!isEmptyField(namesRaw)) {
        names = [String(namesRaw)];
      }

      const notesMap: Record<string, any> = {};
      const rawWith = p.medicalHistory2WithNotes;

      if (Array.isArray(rawWith)) {
        rawWith.forEach((it: any) => {
          if (it && it.name) notesMap[it.name] = it.note;
        });
      } else if (rawWith && typeof rawWith === "object") {
        Object.entries(rawWith).forEach(([name, note]) => {
          notesMap[name] = note;
        });
      }

      const segments = names
        .filter((name) => !isEmptyField(name))
        .map((name) => {
          const note = notesMap[name];
          if (!isEmptyField(note)) {
            return `${name}(${note})`;
          }
          return name;
        });

      if (segments.length > 0) {
        result.push(["medicalHistory2", segments.join(", ")]);
        used.add("medicalHistory2");
        used.add("medicalHistory2WithNotes");
        used.add("medicalHistory2Notes");
      }
      continue;
    }

    // ⭐ 家族病史與備註：整合 familyHistory + familyHistoryNotes / familyHistoryWithNotes
    if (key === "familyHistory") {
      const namesRaw = p.familyHistory;
      let names: string[] = [];

      if (Array.isArray(namesRaw)) {
        names = namesRaw;
      } else if (!isEmptyField(namesRaw)) {
        names = [String(namesRaw)];
      }

      const notesMap: Record<string, any> = {};
      const notesObj = p.familyHistoryNotes;

      if (
        notesObj &&
        typeof notesObj === "object" &&
        !Array.isArray(notesObj)
      ) {
        Object.entries(notesObj).forEach(([name, note]) => {
          notesMap[name] = note;
        });
      }

      const rawWith = p.familyHistoryWithNotes;

      if (Array.isArray(rawWith)) {
        rawWith.forEach((it: any) => {
          if (it && it.name) notesMap[it.name] = it.note;
        });
      } else if (rawWith && typeof rawWith === "object") {
        Object.entries(rawWith).forEach(([name, note]) => {
          notesMap[name] = note;
        });
      }

      const segments = names
        .filter((name) => !isEmptyField(name))
        .map((name) => {
          const note = notesMap[name];
          if (!isEmptyField(note)) {
            return `${name}(${note})`;
          }
          return name;
        });

      if (segments.length > 0) {
        result.push(["familyHistory", segments.join(", ")]);
        used.add("familyHistory");
        used.add("familyHistoryWithNotes");
        used.add("familyHistoryNotes");
      }
      continue;
    }

    // 其餘「含備註」欄位不另外顯示
    if (
      key === "medicalHistory2WithNotes" ||
      key === "familyHistoryWithNotes"
    ) {
      used.add(key);
      continue;
    }

    addIfNotEmpty(key);
  }

  // 4. 任何其他未列到但有值的欄位（保險用）
  for (const [key, value] of Object.entries(p)) {
    if (!used.has(key) && !isEmptyField(value)) {
      result.push([key, value]);
      used.add(key);
    }
  }

  return result;
});

const showDetail = (p: PatientForm) => {
  selectedPatient.value = p;
};

/* ====== 載入資料 ====== */
onMounted(async () => {
  if (!list.value.length) {
    await patientStore.fetchForms();
  }
});
</script>
