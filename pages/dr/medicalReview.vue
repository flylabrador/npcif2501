<template>
  <v-main>    <!-- 置頂 App Bar：加上 app 才不會遮住內容 -->
    <v-app-bar app color="primary" flat>
      <v-app-bar-title>心臟內科初診病人問診表服務系統c1</v-app-bar-title>
      <v-spacer />
      <v-btn icon="mdi-theme-light-dark" @click="toggleTheme" />
      <v-btn icon="mdi-menu" @click="drawer = !drawer" />
    </v-app-bar>
    <v-container class="py-6">
      <v-card elevation="2">
        <v-card-title class="text-h6 font-weight-bold">
          病患資料問診[20]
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
                  <v-btn
                    size="small"
                    variant="text"
                    color="success"
                    @click="startInterview(p)"
                  >
                    問診
                  </v-btn>
                </td>
              </tr>
            </tbody>
          </v-table>

          <!-- 明細（只讀：完整欄位） -->
          <v-expand-transition>
            <v-card
              v-if="selectedPatient && !interviewMode"
              class="mt-6"
              variant="outlined"
            >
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

          <!-- 醫師問診編輯表單（完整問診 + 醫師備註 + 狀態） -->
          <v-expand-transition>
            <div v-if="interviewMode" class="mt-6">
              <v-card elevation="2">
                <v-card-title class="text-red font-weight-bold text-center">
                  問診
                </v-card-title>

                <v-card-text>
                  <v-form @submit.prevent="submitInterview">
                    <!-- 基本資料（可收合） -->
                    <v-expansion-panels v-model="panelsBasic" class="mb-6">
                      <v-expansion-panel elevation="1">
                        <v-expansion-panel-title>
                          <span class="text-subtitle-1">基本資料</span>
                        </v-expansion-panel-title>
                        <v-expansion-panel-text>
                          <!-- 姓名 / 看診號碼 -->
                          <v-row>
                            <v-col cols="12" sm="6">
                              <v-text-field
                                v-model="user.name"
                                label="姓名"
                                variant="outlined"
                                prepend-inner-icon="mdi-account"
                                required
                              />
                            </v-col>
                            <v-col cols="12" sm="6">
                              <v-text-field
                                v-model.number="user.visitNumber"
                                label="看診號碼"
                                type="number"
                                inputmode="numeric"
                                variant="outlined"
                                :rules="[intPositive]"
                                suffix="號"
                              />
                            </v-col>
                          </v-row>

                          <!-- 性別 / 年齡 -->
                          <v-row>
                            <v-col cols="12" sm="6">
                              <v-label class="mb-2 d-inline-block"
                                >性別</v-label
                              >
                              <v-radio-group v-model="user.gender" inline>
                                <v-radio label="男" value="male" />
                                <v-radio label="女" value="female" />
                                <v-radio label="其他" value="other" />
                              </v-radio-group>
                            </v-col>
                            <v-col cols="12" sm="6">
                              <v-text-field
                                v-model.number="user.age"
                                label="年齡（歲）"
                                type="number"
                                step="0.1"
                                inputmode="decimal"
                                variant="outlined"
                                :rules="ageRules"
                              />
                            </v-col>
                          </v-row>

                          <!-- 身高 / 體重 / BMI -->
                          <v-row>
                            <v-col cols="12" sm="4">
                              <v-text-field
                                v-model.number="user.heightCm"
                                label="身高（cm）"
                                type="number"
                                step="0.1"
                                suffix="cm"
                                variant="outlined"
                                :rules="[positive, oneDecimal]"
                              />
                            </v-col>
                            <v-col cols="12" sm="4">
                              <v-text-field
                                v-model.number="user.weightKg"
                                label="體重（kg）"
                                type="number"
                                step="0.1"
                                suffix="kg"
                                variant="outlined"
                                :rules="[positive, oneDecimal]"
                              />
                            </v-col>
                            <v-col cols="12" sm="4">
                              <v-text-field
                                :model-value="
                                  user.bmi !== null ? user.bmi.toFixed(1) : '—'
                                "
                                label="BMI"
                                suffix="kg/m²"
                                variant="outlined"
                                readonly
                              />
                            </v-col>
                          </v-row>

                          <!-- 診間血壓 -->
                          <v-label class="mb-2 d-inline-block"
                            >診間血壓（mmHg）</v-label
                          >
                          <v-row>
                            <v-col cols="12" sm="4">
                              <v-text-field
                                v-model.number="user.bpSys"
                                label="收縮壓"
                                type="number"
                                suffix="mmHg"
                                variant="outlined"
                                :rules="[
                                  intRange(60, 260, '請輸入 60–260 的整數'),
                                ]"
                              />
                            </v-col>
                            <v-col cols="12" sm="4">
                              <v-text-field
                                v-model.number="user.bpDia"
                                label="舒張壓"
                                type="number"
                                suffix="mmHg"
                                variant="outlined"
                                :rules="[
                                  intRange(30, 160, '請輸入 30–160 的整數'),
                                ]"
                              />
                            </v-col>
                            <v-col cols="12" sm="4">
                              <v-text-field
                                v-model.number="user.pulseRate"
                                label="心跳或脈搏數（次/分）"
                                type="number"
                                inputmode="numeric"
                                suffix="次/分"
                                variant="outlined"
                                :rules="[intPositive]"
                              />
                            </v-col>
                          </v-row>
                        </v-expansion-panel-text>
                      </v-expansion-panel>
                    </v-expansion-panels>

                    <!-- 主訴（可收合 + 小計數） -->
                    <v-expansion-panels v-model="panelsComplaint" class="mt-2">
                      <v-expansion-panel elevation="1">
                        <v-expansion-panel-title>
                          <div class="d-flex align-center w-100">
                            <span class="text-subtitle-1"
                              >主訴（主要掛號原因）</span
                            >
                            <v-spacer />
                            <v-chip size="small" color="primary" variant="flat">
                              已勾選 {{ complaintCount }} 項
                            </v-chip>
                          </div>
                        </v-expansion-panel-title>
                        <v-expansion-panel-text>
                          <template
                            v-for="symptom in symptomGroups"
                            :key="symptom.key"
                          >
                            <v-divider class="my-4" />
                            <v-label class="mb-2 d-inline-block">{{
                              symptom.label
                            }}</v-label>
                            <v-radio-group v-model="user[symptom.key]" inline>
                              <v-radio label="無" value="none" />
                              <v-radio label="有" value="yes" />
                            </v-radio-group>

                            <v-expand-transition>
                              <div v-if="user[symptom.key] === 'yes'">
                                <!-- 胸悶痛：疼痛位置 + 昏倒情形 -->
                                <template
                                  v-if="symptom.key === 'chestTightnessPain'"
                                >
                                  <v-text-field
                                    v-model="user.chestTightnessPainLocation"
                                    label="疼痛位置"
                                    variant="outlined"
                                    placeholder="例如：胸骨後、左胸、右胸、放射到手臂等"
                                    clearable
                                  />
                                  <v-label class="mb-2 d-inline-block mt-2"
                                    >昏倒情形</v-label
                                  >
                                  <v-radio-group
                                    v-model="user.chestTightnessPainSyncope"
                                    inline
                                  >
                                    <v-radio label="無" value="none" />
                                    <v-radio label="昏倒" value="syncope" />
                                    <v-radio
                                      label="快昏倒"
                                      value="nearSyncope"
                                    />
                                  </v-radio-group>
                                </template>

                                <!-- 心悸 / 暈眩 / 水腫 類型多選 -->
                                <template
                                  v-if="
                                    [
                                      'palpitation',
                                      'dizziness',
                                      'edema',
                                    ].includes(symptom.key)
                                  "
                                >
                                  <v-autocomplete
                                    v-if="symptom.key === 'palpitation'"
                                    v-model="user[`${symptom.key}Type`]"
                                    :items="palpitationOptions"
                                    label="心悸型態（可複選）"
                                    chips
                                    multiple
                                    variant="outlined"
                                  />
                                  <v-autocomplete
                                    v-else-if="symptom.key === 'dizziness'"
                                    v-model="user[`${symptom.key}Type`]"
                                    :items="dizzinessOptions"
                                    label="暈眩型態（可複選）"
                                    chips
                                    multiple
                                    variant="outlined"
                                  />
                                  <v-autocomplete
                                    v-else-if="symptom.key === 'edema'"
                                    v-model="user[`${symptom.key}Type`]"
                                    :items="edemaOptions"
                                    label="水腫部位（可複選）"
                                    chips
                                    multiple
                                    variant="outlined"
                                  />
                                </template>

                                <!-- 血壓控制不良：專屬欄位 -->
                                <template
                                  v-if="
                                    symptom.key === 'hypertensionPoorControl'
                                  "
                                >
                                  <v-label class="mb-2 d-inline-block"
                                    >最近血壓值（mmHg）</v-label
                                  >
                                  <v-row>
                                    <v-col cols="12" sm="6">
                                      <v-text-field
                                        v-model.number="
                                          user.hypertensionRecentSys
                                        "
                                        label="收縮壓"
                                        type="number"
                                        suffix="mmHg"
                                        variant="outlined"
                                        :rules="[intRange(60, 260)]"
                                      />
                                    </v-col>
                                    <v-col cols="12" sm="6">
                                      <v-text-field
                                        v-model.number="
                                          user.hypertensionRecentDia
                                        "
                                        label="舒張壓"
                                        type="number"
                                        suffix="mmHg"
                                        variant="outlined"
                                        :rules="[intRange(30, 160)]"
                                      />
                                    </v-col>
                                  </v-row>

                                  <v-label class="mb-2 d-inline-block"
                                    >目前血壓用藥</v-label
                                  >
                                  <v-radio-group
                                    v-model="
                                      user.hypertensionMedicationAdherence
                                    "
                                    inline
                                  >
                                    <v-radio label="無" value="none" />
                                    <v-radio
                                      label="有規律服藥"
                                      value="regular"
                                    />
                                    <v-radio
                                      label="不規律服藥"
                                      value="irregular"
                                    />
                                  </v-radio-group>

                                  <v-text-field
                                    v-if="
                                      user.hypertensionMedicationAdherence !==
                                      'none'
                                    "
                                    v-model="user.hypertensionMedNames"
                                    label="藥名"
                                    variant="outlined"
                                    clearable
                                  />
                                </template>

                                <!-- 其他（請自行描述） -->
                                <template
                                  v-else-if="symptom.key === 'otherSymptom'"
                                >
                                  <v-text-field
                                    v-model="user.otherDescription"
                                    variant="outlined"
                                    placeholder="請輸入描述..."
                                    clearable
                                  />
                                </template>

                                <!-- 其餘群組：通用欄位 -->
                                <template v-else>
                                  <v-row>
                                    <v-col cols="12" sm="6">
                                      <v-text-field
                                        v-model.number="
                                          user[`${symptom.key}DurationValue`]
                                        "
                                        label="發生多久（數值）"
                                        type="number"
                                        variant="outlined"
                                      />
                                    </v-col>
                                    <v-col cols="12" sm="6">
                                      <v-select
                                        v-model="
                                          user[`${symptom.key}DurationUnit`]
                                        "
                                        :items="durationUnits"
                                        label="單位"
                                        variant="outlined"
                                      />
                                    </v-col>
                                  </v-row>

                                  <v-select
                                    v-model="user[`${symptom.key}Frequency`]"
                                    :items="frequencyOptions"
                                    label="發作頻率"
                                    variant="outlined"
                                  />
                                </template>
                              </div>
                            </v-expand-transition>
                          </template>
                        </v-expansion-panel-text>
                      </v-expansion-panel>
                    </v-expansion-panels>

                    <!-- 病史（可收合，無計數） -->
                    <v-expansion-panels v-model="panelsHistory" class="mt-6">
                      <v-expansion-panel elevation="1">
                        <v-expansion-panel-title>
                          <span class="text-subtitle-1">病史</span>
                        </v-expansion-panel-title>
                        <v-expansion-panel-text>
                          <v-autocomplete
                            v-model="user.medicalHistory1"
                            :items="medicalHistory1"
                            label="過去病史1（請進入勾選）"
                            chips
                            multiple
                            variant="outlined"
                          />

                          <!-- 過去病史2 + 勾選後逐項補充 -->
                          <v-autocomplete
                            v-model="user.medicalHistory2"
                            :items="medicalHistory2"
                            label="過去病史2（請進入勾選）"
                            chips
                            multiple
                            variant="outlined"
                          />
                          <div v-if="user.medicalHistory2?.length" class="mt-2">
                            <v-row
                              v-for="d in user.medicalHistory2"
                              :key="d"
                              class="mb-1"
                            >
                              <v-col cols="12">
                                <v-text-field
                                  v-model="user.medicalHistory2Notes[d]"
                                  :label="`${d}（補充說明）`"
                                  variant="outlined"
                                  clearable
                                  :rules="
                                    d === '其他慢性病'
                                      ? [noteRequiredIfSelected('其他慢性病')]
                                      : []
                                  "
                                />
                              </v-col>
                            </v-row>
                          </div>

                          <!-- 家族病史：只有惡性腫瘤需要補充說明 -->
                          <v-autocomplete
                            v-model="user.familyHistory"
                            :items="familyHistory"
                            label="家族病史（請進入勾選）"
                            chips
                            multiple
                            variant="outlined"
                          />
                          <div
                            v-if="user.familyHistory?.includes('惡性腫瘤')"
                            class="mt-2"
                          >
                            <v-text-field
                              v-model="user.familyHistoryNotes['惡性腫瘤']"
                              label="惡性腫瘤（補充說明）"
                              variant="outlined"
                              clearable
                              :rules="[
                                familyNoteRequiredIfSelected('惡性腫瘤'),
                              ]"
                            />
                          </div>
                        </v-expansion-panel-text>
                      </v-expansion-panel>
                    </v-expansion-panels>

                    <!-- 手術史 / 藥物過敏 -->
                    <v-divider class="my-4" />

                    <!-- 過去手術史 -->
                    <v-label class="mb-2 d-inline-block">過去手術史</v-label>
                    <v-radio-group v-model="user.opHistory" inline>
                      <v-radio label="無" value="none" />
                      <v-radio label="有" value="yes" />
                    </v-radio-group>
                    <v-expand-transition>
                      <div v-if="user.opHistory === 'yes'">
                        <v-text-field
                          v-model="user.surgeryName"
                          label="手術名稱"
                          variant="outlined"
                          clearable
                          :rules="[requiredIf('opHistory', 'yes')]"
                        />
                      </div>
                    </v-expand-transition>

                    <!-- 藥物過敏 -->
                    <v-label class="mb-2 d-inline-block mt-4">藥物過敏</v-label>
                    <v-radio-group v-model="user.drugAllergy" inline>
                      <v-radio label="無" value="none" />
                      <v-radio label="有" value="yes" />
                    </v-radio-group>
                    <v-expand-transition>
                      <div v-if="user.drugAllergy === 'yes'">
                        <v-text-field
                          v-model="user.allergyName"
                          label="過敏藥物名稱"
                          variant="outlined"
                          clearable
                          :rules="[requiredIf('drugAllergy', 'yes')]"
                        />
                      </div>
                    </v-expand-transition>

                    <!-- 生活背景 -->
                    <v-divider class="my-6" />
                    <v-label class="mb-2 d-inline-block">生活背景</v-label>
                    <v-row>
                      <v-col cols="12" sm="6">
                        <v-select
                          v-model="user.livingStatus"
                          :items="livingStatusItems"
                          label="居住情形"
                          variant="outlined"
                          placeholder="請選擇：獨居 / 與家人同住"
                          clearable
                        />
                      </v-col>
                      <v-col cols="12" sm="6">
                        <v-select
                          v-model="user.educationLevel"
                          :items="educationLevels"
                          label="教育程度"
                          variant="outlined"
                          placeholder="請選擇教育程度"
                          clearable
                        />
                      </v-col>
                    </v-row>

                    <!-- 抽菸 -->
                    <v-label class="mb-2 d-inline-block mt-2">抽菸</v-label>
                    <v-radio-group v-model="user.smokingStatus" inline>
                      <v-radio label="無" value="none" />
                      <v-radio label="有" value="yes" />
                      <v-radio label="已戒菸" value="quit" />
                    </v-radio-group>

                    <v-expand-transition>
                      <div v-if="user.smokingStatus === 'yes'">
                        <v-row>
                          <v-col cols="12" sm="6">
                            <v-text-field
                              v-model.number="user.smokeYears"
                              label="菸齡（年）"
                              type="number"
                              step="0.1"
                              variant="outlined"
                              :rules="[
                                requiredIf('smokingStatus', 'yes'),
                                positive,
                                oneDecimal,
                              ]"
                            />
                          </v-col>
                          <v-col cols="12" sm="6">
                            <v-text-field
                              v-model.number="user.smokePerDay"
                              label="每天支數（支）"
                              type="number"
                              inputmode="numeric"
                              variant="outlined"
                              :rules="[
                                requiredIf('smokingStatus', 'yes'),
                                intPositive,
                              ]"
                            />
                          </v-col>
                        </v-row>
                      </div>
                    </v-expand-transition>

                    <v-expand-transition>
                      <div v-if="user.smokingStatus === 'quit'">
                        <v-text-field
                          v-model.number="user.smokeYears"
                          label="菸齡（年）"
                          type="number"
                          step="0.1"
                          variant="outlined"
                          :rules="[
                            requiredIf('smokingStatus', 'quit'),
                            positive,
                            oneDecimal,
                          ]"
                        />
                      </div>
                    </v-expand-transition>

                    <!-- 喝酒 -->
                    <v-label class="mb-2 d-inline-block mt-4">喝酒</v-label>
                    <v-radio-group v-model="user.alcoholStatus" inline>
                      <v-radio label="無" value="none" />
                      <v-radio label="有" value="yes" />
                    </v-radio-group>

                    <v-expand-transition>
                      <div v-if="user.alcoholStatus === 'yes'">
                        <v-row>
                          <v-col cols="12" sm="4">
                            <v-text-field
                              v-model.number="user.alcoholAmountCc"
                              label="喝多少（cc）"
                              type="number"
                              variant="outlined"
                              :rules="[
                                requiredIf('alcoholStatus', 'yes'),
                                positive,
                              ]"
                            />
                          </v-col>
                          <v-col cols="12" sm="4">
                            <v-text-field
                              v-model.number="user.alcoholFrequencyDays"
                              label="多久喝一次（天）"
                              type="number"
                              variant="outlined"
                              :rules="[
                                requiredIf('alcoholStatus', 'yes'),
                                positive,
                              ]"
                            />
                          </v-col>
                          <v-col cols="12" sm="4">
                            <v-text-field
                              v-model="user.alcoholDrinkName"
                              label="酒名"
                              variant="outlined"
                              :rules="[requiredIf('alcoholStatus', 'yes')]"
                              clearable
                            />
                          </v-col>
                        </v-row>
                      </div>
                    </v-expand-transition>

                    <v-divider class="my-6" />
                    <v-label class="mb-2 d-inline-block">醫師備註</v-label>
                    <v-textarea
                      v-model="user.doctorNote"
                      label="醫師備註"
                      auto-grow
                      rows="3"
                      variant="outlined"
                      clearable
                    />
                    <v-select
                      v-model="user.status"
                      :items="statusOptions"
                      label="狀態"
                      variant="outlined"
                      clearable
                    />

                    <div class="mt-6 d-flex gap-4">
                      <v-btn type="submit" color="primary">確認</v-btn>
                      <v-btn
                        color="secondary"
                        variant="outlined"
                        @click="cancelInterview"
                      >
                        取消
                      </v-btn>
                    </div>
                  </v-form>
                </v-card-text>
              </v-card>
            </div>
          </v-expand-transition>
        </v-card-text>
      </v-card>
    </v-container>
  </v-main>
</template>

<script setup lang="ts">
import { ref, watch, computed, onMounted } from "vue";
import { storeToRefs } from "pinia";
import { usePatientStore, type PatientForm } from "~/stores/patient";
import { useToast } from "~/composables/useToast";

const { toggleTheme } = useThemeToggle();
const toast = useToast();
const patientStore = usePatientStore();
const { list, loading, error } = storeToRefs(patientStore);

/* ====== 問診表用狀態 ====== */
const panelsBasic = ref([0]);
const panelsComplaint = ref([0]);
const panelsHistory = ref<number[]>([]);
const interviewMode = ref(false);
const interviewId = ref<number | null>(null);

/* 主訴 8 群組 */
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

const complaintCount = computed(() =>
  symptomGroups.reduce(
    (acc, s) => acc + (user.value[s.key] === "yes" ? 1 : 0),
    0
  )
);

/* 特定選項 */
const palpitationOptions = [
  "跳太快",
  "跳太慢",
  "不規律",
  "跳太用力",
  "跳不起來",
  "心臟無力感",
];
const dizzinessOptions = [
  "又暈又眩",
  "頭重重的（無旋轉/無晃動感）",
  "合併昏倒/快昏倒/失去意識",
];
const edemaOptions = ["全身", "單腳", "雙腳"];

/* 生活背景下拉資料 */
const livingStatusItems = ["獨居", "與家人同住"];
const educationLevels = [
  "無",
  "小學",
  "國中",
  "高中",
  "專科",
  "大學",
  "碩士",
  "博士",
];

/* 下拉選項（通用） */
const durationUnits = ["天", "週", "月", "年"];
const frequencyOptions = ["每天", "2~3天一次", "1週一次", "偶爾一次"];
const medicalHistory1 = [
  "高血壓",
  "心衰竭",
  "高血脂",
  "心肌梗塞",
  "冠狀動脈疾病",
  "瓣膜性心臟病",
  "週邊動脈阻塞",
  "心律不整",
  "心臟節律器",
  "心臟去顫器",
  "糖尿病",
  "中風",
  "慢性腎衰竭",
  "氣喘",
  "COPD",
  "消化性潰瘍",
  "胃食道逆流",
  "B型肝炎",
  "C型肝炎",
  "肝硬化",
  "甲狀腺亢進",
  "甲狀腺低下",
  "貧血",
];
const medicalHistory2 = ["心律不整", "慢性肺部疾病", "惡性腫瘤", "其他慢性病"];
const familyHistory = ["中風", "冠狀動脈疾病/心肌梗塞", "猝死", "惡性腫瘤"];

function createEmptyUser() {
  return {
    name: "",
    visitNumber: null,
    gender: "male",
    age: null,
    heightCm: null,
    weightKg: null,
    bmi: null,
    bpSys: null,
    bpDia: null,
    pulseRate: null,

    // 主訴通用欄位
    ...Object.fromEntries(
      symptomGroups.flatMap((s) => [
        [s.key, "none"],
        [`${s.key}DurationValue`, null],
        [`${s.key}DurationUnit`, null],
        [`${s.key}Frequency`, null],
      ])
    ),

    // 特定主訴附加資料
    palpitationType: [],
    dizzinessType: [],
    edemaType: [],
    chestTightnessPainLocation: "",
    chestTightnessPainSyncope: "none",
    hypertensionRecentSys: null,
    hypertensionRecentDia: null,
    hypertensionMedicationAdherence: null,
    hypertensionMedNames: "",
    otherDescription: "",

    // 病史
    medicalHistory1: [] as string[],
    medicalHistory2: [] as string[],
    medicalHistory2Notes: {} as Record<string, string>,
    familyHistory: [] as string[],
    familyHistoryNotes: {} as Record<string, string>,

    // 手術史 / 藥物過敏
    opHistory: "none",
    surgeryName: "",
    drugAllergy: "none",
    allergyName: "",

    // 生活背景
    livingStatus: null as string | null,
    educationLevel: null as string | null,

    // 抽菸
    smokingStatus: "none",
    smokeYears: null as number | null,
    smokePerDay: null as number | null,

    // 喝酒
    alcoholStatus: "none",
    alcoholAmountCc: null as number | null,
    alcoholFrequencyDays: null as number | null,
    alcoholDrinkName: "",

    doctorNote: "",
    status: "",
  };
}

const user = ref<any>(createEmptyUser());

/* 驗證規則 */
const oneDecimal = (v: any) =>
  v === "" ||
  v == null ||
  /^(\d+|\d+\.\d)$/.test(String(v)) ||
  "僅允許到小數一位";
const positive = (v: any) =>
  v === "" || v == null || Number(v) > 0 || "需大於 0";
const intPositive = (v: any) => {
  if (v === "" || v == null) return "必填";
  const n = Number(v);
  return (Number.isInteger(n) && n > 0) || "請輸入大於 0 的整數";
};
const intRange = (min: number, max: number, msg?: string) => (v: any) =>
  v === "" ||
  v == null ||
  (Number.isInteger(+v) && +v >= min && +v <= max) ||
  (msg ?? `請輸入 ${min}-${max}`);
const ageRules = [
  (v: any) =>
    v === "" || v == null ? "請輸入年齡" : +v > 0 ? true : "需大於 0",
];

/* 有條件必填 */
const requiredIf =
  (field: keyof ReturnType<typeof createEmptyUser>, expected: any) =>
  (v: any) => {
    if ((user.value as any)[field] === expected) {
      if (Array.isArray(v)) return v.length > 0 || "此欄位為必填";
      return (v !== "" && v != null) || "此欄位為必填";
    }
    return true;
  };

/* 「其他慢性病」被勾選則備註必填 */
const noteRequiredIfSelected = (tag: string) => (v: any) => {
  return user.value.medicalHistory2.includes(tag)
    ? (v != null && String(v).trim() !== "") || "請補充說明"
    : true;
};

/* 家族病史「惡性腫瘤」被勾選則備註必填 */
const familyNoteRequiredIfSelected = (tag: string) => (v: any) => {
  return user.value.familyHistory.includes(tag)
    ? (v != null && String(v).trim() !== "") || "請補充說明"
    : true;
};

/* BMI 自動計算 */
watch(
  () => [user.value.heightCm, user.value.weightKg],
  ([h, w]) => {
    const H = +h;
    const W = +w;
    user.value.bmi =
      H > 0 && W > 0 ? Math.round((W / (H / 100) ** 2) * 10) / 10 : null;
  },
  { immediate: true }
);

/* 其他 watch */
watch(
  () => user.value.hypertensionMedicationAdherence,
  (val) => {
    if (val === "none") user.value.hypertensionMedNames = "";
  }
);

watch(
  () => user.value.smokingStatus,
  (s) => {
    if (s === "none") {
      user.value.smokeYears = null;
      user.value.smokePerDay = null;
    }
    if (s === "quit") {
      user.value.smokePerDay = null;
    }
  }
);

watch(
  () => user.value.alcoholStatus,
  (s) => {
    if (s === "none") {
      user.value.alcoholAmountCc = null;
      user.value.alcoholFrequencyDays = null;
      user.value.alcoholDrinkName = "";
    }
  }
);

/* ====== 查詢條件狀態 ====== */
const dateMenu = ref(false);
const dateValue = ref<Date | null>(null);
const searchDate = ref<string | null>(null);
const searchSession = ref<string | null>(null);
const searchName = ref("");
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
  interviewMode.value = false;
  interviewId.value = null;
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
  interviewMode.value = false;
};

/* 狀態選項（問診用） */
const statusOptions = ["新增", "更新", "問診完成", "已傳送"];

/* ====== 問診：開始 / 取消 / 確認 ====== */
const startInterview = (p: PatientForm) => {
  interviewMode.value = true;
  selectedPatient.value = p;
  interviewId.value = p.id;

  user.value = {
    ...createEmptyUser(),
    ...p,
  };

  if (!user.value.status) {
    user.value.status = "問診完成";
  }

  panelsBasic.value = [0];
  panelsComplaint.value = [0];
};

const submitInterview = async () => {
  if (!interviewId.value) return;

  const medicalHistory2WithNotes = user.value.medicalHistory2.map(
    (name: string) => ({
      name,
      note: user.value.medicalHistory2Notes[name] || "",
    })
  );
  const familyHistoryWithNotes = user.value.familyHistory.map(
    (name: string) => ({
      name,
      note: user.value.familyHistoryNotes[name] || "",
    })
  );

  const payload: any = {
    ...user.value,
    medicalHistory2WithNotes,
    familyHistoryWithNotes,
  };

  payload.status = payload.status || "問診完成";

  try {
    await patientStore.updateForm(interviewId.value, payload);
    toast.success("問診內容已儲存");
    interviewMode.value = false;
    await patientStore.fetchForms();
  } catch (e: any) {
    console.error(e);
    toast.error("儲存問診內容失敗");
  }
};

const cancelInterview = () => {
  interviewMode.value = false;
  interviewId.value = null;
};

/* ====== 載入資料 ====== */
onMounted(async () => {
  if (!list.value.length) {
    await patientStore.fetchForms();
  }
});
</script>
