<template>
  <v-main>
    <!-- 置頂 App Bar：加上 app 才不會遮住內容 -->
    <v-app-bar app color="primary" flat>
      <v-app-bar-title>心臟內科初診病人問診表服務系統c1</v-app-bar-title>
      <v-spacer />
      <v-btn icon="mdi-theme-light-dark" @click="toggleTheme" />
      <v-btn icon="mdi-menu" @click="drawer = !drawer" />
    </v-app-bar>

    <!-- 主內容 -->

    <v-container class="entry-bg fill-height pa-0">
      <v-row class="fill-height" align="center" justify="center">
        <v-col cols="12" md="8" lg="6">
          <v-card class="pa-8 text-center elevation-4 rounded-xl">
            <!-- 心臟圖示 -->
            <v-avatar size="80" class="mb-4 mx-auto" color="primary">
              <v-icon size="48"> mdi-heart-pulse </v-icon>
            </v-avatar>

            <!-- 標題 -->
            <div class="text-h5 text-md-h4 font-weight-bold mb-2">
              心臟內科初診問診表服務系統Menu[00]
            </div>

            <!-- 三步驟入口示意圖 -->
            <v-row class="mb-6" justify="center">
              <v-col cols="12" sm="10">
                <v-sheet class="pa-4 rounded-lg" color="primary-lighten-5">
                </v-sheet>
              </v-col>
            </v-row>

            <!-- 1病患資料查詢入口按鈕 -->
            <v-row class="mb-6" justify="center" color="warning">
              <!-- 病患資料查詢入口按鈕 -->
              <v-btn color="warning" size="large" class="px-8" :to="'/pat/'">
                病患資料填寫
                <v-icon end>mdi-arrow-right</v-icon>
              </v-btn>
            </v-row>

            <!-- 2醫師看診按鈕 -->
            <v-row class="mb-6" justify="center" color="secondary">
              <v-btn
                color="secondary"
                size="large"
                class="px-8"
                :to="'/dr'"
              >
                醫師看診
                <v-icon end>mdi-arrow-right</v-icon>
              </v-btn>
            </v-row>

            <!-- 3看診紀錄查詢按鈕 -->
            <v-row class="mb-6" justify="center" color="success">
              <v-btn color="success" size="large" class="px-8" :to="'/query'">
                看診紀錄查詢
                <v-icon end>mdi-arrow-right</v-icon>
              </v-btn>
            </v-row>

            <!-- 4看診時段設定按鈕 -->
            <v-row class="mb-6" justify="center" color="primary">
              <v-btn color="primary" size="large" class="px-8" :to="'/adm/'">
                看診時段設定
                <v-icon end>mdi-arrow-right</v-icon>
              </v-btn>
            </v-row>

            <div class="mt-4 text-caption text-medium-emphasis">
              本系統為院內專用，請妥善保護病人資訊。
            </div>
          </v-card>
        </v-col>
      </v-row>
    </v-container>

    <!-- Footer：加上 app -->
    <v-footer app color="grey-lighten-3">
      <v-spacer />
      <span class="text-caption">© 2025 心臟內科初診病人問診表</span>
    </v-footer>
  </v-main>
</template>
<script setup lang="ts">
import { ref } from "vue";
import { useThemeToggle } from "~/composables/useThemeToggle";

const drawer = ref(false);
const { toggleTheme } = useThemeToggle();
</script>

<style scoped>
/* 整頁淡淡漸層背景 */
.entry-bg {
  background: linear-gradient(145deg, #ffffff 0%, #e8f2ff 40%, #dbeaff 100%);
}
</style>
