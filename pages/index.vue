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
    <v-row
      class="fill-height"
      align="center"
      justify="center"
    >
      <v-col cols="12" md="8" lg="6">
        <v-card
          class="pa-8 text-center elevation-4 rounded-xl"
        >
          <!-- 心臟圖示 -->
          <v-avatar
            size="80"
            class="mb-4 mx-auto"
            color="primary"
          >
            <v-icon size="48">
              mdi-heart-pulse
            </v-icon>
          </v-avatar>

          <!-- 標題 -->
          <div class="text-h5 text-md-h4 font-weight-bold mb-2">
            心臟內科初診問診表服務系統
          </div>

          <!-- 說明文字 -->
          <div class="text-body-1 text-medium-emphasis mb-6">
            請先建立病患基本資料，完成後即可開始填寫心臟內科問診表，
            系統將自動產生問診紀錄提供醫師使用。
          </div>

          <!-- 三步驟入口示意圖 -->
          <v-row class="mb-6" justify="center">
            <v-col cols="12" sm="10">
              <v-sheet
                class="pa-4 rounded-lg"
                color="primary-lighten-5"
              >
                <v-row>
                  <v-col
                    cols="12"
                    sm="4"
                    class="d-flex align-center mb-3 mb-sm-0"
                  >
                    <v-avatar size="32" color="primary">
                      <span class="text-button font-weight-bold">1</span>
                    </v-avatar>
                    <span class="ml-3 text-body-2 text-sm-body-1 font-weight-medium">
                      填寫病患資料
                    </span>
                  </v-col>

                  <v-col
                    cols="12"
                    sm="4"
                    class="d-flex align-center mb-3 mb-sm-0"
                  >
                    <v-avatar size="32" color="primary">
                      <span class="text-button font-weight-bold">2</span>
                    </v-avatar>
                    <span class="ml-3 text-body-2 text-sm-body-1 font-weight-medium">
                      開始問診表
                    </span>
                  </v-col>

                  <v-col
                    cols="12"
                    sm="4"
                    class="d-flex align-center"
                  >
                    <v-avatar size="32" color="primary">
                      <span class="text-button font-weight-bold">3</span>
                    </v-avatar>
                    <span class="ml-3 text-body-2 text-sm-body-1 font-weight-medium">
                      自動生成問診紀錄
                    </span>
                  </v-col>
                </v-row>
              </v-sheet>
            </v-col>
          </v-row>

          <!-- 入口按鈕 -->
          <v-btn
            color="primary"
            size="large"
            class="px-8"
            :to="'/pat/'"
          >
            進入問診系統
            <v-icon end>mdi-arrow-right</v-icon>
          </v-btn>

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
import { ref } from 'vue'
import { useThemeToggle } from '~/composables/useThemeToggle'

const drawer = ref(false)
const { toggleTheme } = useThemeToggle()
</script>


<style scoped>
/* 整頁淡淡漸層背景 */
.entry-bg {
  background: linear-gradient(
    145deg,
    #ffffff 0%,
    #e8f2ff 40%,
    #dbeaff 100%
  );
}
</style>
