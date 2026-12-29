<template>
  <div style="margin: 0px 0px 15px 0px;font-size: 14px;position: relative">
    <el-row
      class="header"
      id="js-right-header"
    >
      <el-col
        :xs="24"
        :sm="16"
        :md="16"
        :lg="16"
      >
        <div class="select-row">
          <span>{{ $t('m.Lang') }}:</span>
          <span>
            <el-cascader
              v-if="useCascaderLanguageSelect"
              :value="language"
              :options="languageCascaderOptions"
              :props="languageCascaderProps"
              :show-all-levels="false"
              class="left-adjust language-cascader"
              size="small"
              @change="onLangChange"
            ></el-cascader>
            <el-select
              v-else-if="!hasProblemData"
              disabled
              :placeholder="$t('m.ProblemTools_NoLanguageData')"
              class="left-adjust"
              size="small"
            ></el-select>
            <el-select
              v-else
              :value="language"
              @change="onLangChange"
              class="left-adjust"
              size="small"
            >
              <el-option
                v-for="item in languages"
                :key="item"
                :value="item"
              >{{ item }}
              </el-option>
            </el-select>
          </span>
          <span>
            <el-tooltip
              :content="$t('m.Reset_Code')"
              placement="top"
            >
              <el-button
                icon="el-icon-refresh"
                @click="onResetClick"
                size="small"
              ></el-button>
            </el-tooltip>
          </span>
          <span v-if="isAuthenticated && !submitDisabled">
            <el-tooltip
              :content="$t('m.Get_Recently_Passed_Code')"
              placement="top"
            >
              <el-button
                icon="el-icon-download"
                size="small"
                @click="getUserLastAccepetedCode"
              >
              </el-button>
            </el-tooltip>
          </span>
        </div>
      </el-col>
      <el-col
        :xs="24"
        :sm="8"
        :md="8"
        :lg="8"
      >
        <div class="select-row fl-right">
          <span>
            <el-tooltip
              :content="$t('m.Upload_file')"
              placement="bottom"
            >
              <el-button
                icon="el-icon-upload"
                @click="onUploadFile"
                size="small"
              ></el-button>
            </el-tooltip>
          </span>
          <span>
            <input
              type="file"
              id="file-uploader"
              style="display: none"
              @change="onUploadFileDone"
            />
          </span>
          <span>
            <el-tooltip
              :content="$t('m.Code_Editor_Setting')"
              placement="top"
            >
              <el-popover
                placement="bottom"
                width="300"
                trigger="click"
              >
                <el-button
                  slot="reference"
                  icon="el-icon-s-tools"
                  size="small"
                >
                </el-button>
                <div class="setting-title">{{ $t('m.Setting') }}</div>
                <div v-if="renderCodeEditor" class="setting-item">
                  <span class="setting-item-name">
                    <i class="fa fa-tachometer"></i>
                    {{ $t('m.Theme') }}
                  </span>
                  <el-select
                    :value="this.theme"
                    @change="onThemeChange"
                    class="setting-item-value"
                    size="small"
                  >
                    <el-option
                      v-for="item in themes"
                      :key="item.label"
                      :label="$t('m.' + item.label)"
                      :value="item.value"
                    >{{ $t('m.' + item.label) }}
                    </el-option>
                  </el-select>
                </div>
                <div class="setting-item">
                  <span class="setting-item-name">
                    <i class="fa fa-font"></i>
                    {{ $t('m.FontSize') }}
                  </span>
                  <el-select
                    :value="fontSize"
                    @change="onFontSizeChange"
                    class="setting-item-value"
                    size="small"
                  >
                    <el-option
                      v-for="item in fontSizes"
                      :key="item"
                      :label="item"
                      :value="item"
                    >{{ item }}
                    </el-option>
                  </el-select>
                </div>
                <div v-if="!renderCodeEditor" class="setting-item">
                  <span class="setting-item-name">
                    <i class="fa fa-code-fork"></i>
                    {{ $t('m.FontLigatures') }}
                  </span>
                  <el-switch
                    :value="fontLigatures"
                    :aria-label="$t('m.FontLigatures')"
                    @change="onFontLigaturesChange"
                  ></el-switch>
                </div>
                <div v-if="renderCodeEditor" class="setting-item">
                  <span class="setting-item-name">
                    <svg
                      focusable="false"
                      viewBox="0 0 1024 1024"
                      fill="currentColor"
                      width="1.2em"
                      height="1.2em"
                      style="vertical-align: text-bottom;"
                      aria-hidden="true"
                    >
                      <g transform="translate(101.57 355.48)">
                        <rect
                          width="812.53"
                          height="152.35"
                          x="0"
                          y="0"
                          rx="50.78"
                        ></rect>
                        <rect
                          width="812.53"
                          height="50.78"
                          x="0"
                          y="253.92"
                          rx="25.39"
                        ></rect>
                        <rect
                          width="50.78"
                          height="203.13"
                          x="0"
                          y="177.74"
                          rx="25.39"
                        ></rect>
                        <rect
                          width="50.78"
                          height="203.13"
                          x="761.75"
                          y="177.74"
                          rx="25.39"
                        ></rect>
                      </g>
                    </svg> {{ $t('m.TabSize') }}
                  </span>
                  <el-select
                    :value="tabSize"
                    @change="onTabSizeChange"
                    class="setting-item-value"
                    size="small"
                  >
                    <el-option
                      :label="$t('m.Two_Spaces') "
                      :value="2"
                    >
                      {{ $t('m.Two_Spaces') }}
                    </el-option>
                    <el-option
                      :label="$t('m.Four_Spaces') "
                      :value="4"
                    >
                      {{ $t('m.Four_Spaces') }}
                    </el-option>
                    <el-option
                      :label="$t('m.Eight_Spaces') "
                      :value="8"
                    >
                      {{ $t('m.Eight_Spaces') }}
                    </el-option>
                  </el-select>
                </div>
              </el-popover>
            </el-tooltip>
          </span>
          <template v-if="supportFocusMode">
            <span
              v-if="!openFocusMode"
              class="hidden-sm-and-down"
            >
              <el-tooltip
                :content="$t('m.Enter_Focus_Mode')"
                placement="bottom"
              >
                <el-button
                  icon="el-icon-full-screen"
                  @click="switchFocusMode(true)"
                  size="small"
                ></el-button>
              </el-tooltip>
            </span>
            <span
              v-else
              class="hidden-sm-and-down"
            >
              <el-tooltip
                :content="$t('m.Exit_Focus_Mode')"
                placement="bottom"
              >
                <el-button
                  @click="switchFocusMode(false)"
                  size="small"
                >
                  <svg
                    focusable="false"
                    viewBox="0 0 1024 1024"
                    fill="currentColor"
                    width="0.95em"
                    height="0.95em"
                    aria-hidden="true"
                  >
                    <path d="M463.04 863.32h-88.51V641.14H152.35v-88.87H463.4l-.36 311.05zM863.32 463.4H552.27l.31-311.05h88.56v222.18h222.18v88.87z">
                    </path>
                  </svg>
                </el-button>
              </el-tooltip>
            </span>
          </template>
        </div>
      </el-col>
    </el-row>
    <div :style="'line-height: 1.5;font-size:'+fontSize">
      <codemirror
        v-if="renderCodeEditor"
        class="js-right"
        :value="value"
        :options="options"
        @change="onEditorCodeChange"
        ref="myEditor"
      ></codemirror>
    </div>
    <el-drawer
      :visible.sync="openTestCaseDrawer"
      style="position: absolute;"
      :modal="false"
      size="40%"
      :with-header="false"
      @close="closeDrawer"
      direction="btt"
    >
      <el-tabs
        v-model="testJudgeActiveTab"
        type="border-card"
        style="height: 100%;"
        @tab-click="handleClick"
      >
        <el-tab-pane
          :label="$t('m.Test_Case')"
          name="input"
          style="margin-right: 15px;margin-top: 8px;"
        >
          <div class="mt-10">
            <el-tag
              type="primary"
              class="tj-test-tag"
              size="samll"
              v-for="(example, index) of problemTestCase"
              :key="index"
              @click="addTestCaseToTestJudge(example.input, example.output, index)"
              :effect="example.active?'dark':'plain'"
            >
              {{ $t('m.Fill_Case') }} {{ index+1 }}
            </el-tag>
          </div>
          <el-input
            type="textarea"
            class="mt-10"
            :rows="7"
            show-word-limit
            resize="none"
            maxlength="1000"
            v-model="userInput"
          >
          </el-input>
        </el-tab-pane>
        <el-tab-pane
          :label="$t('m.Test_Result')"
          name="result"
        >
          <div v-loading="testJudgeLoding">
            <template v-if="autoTestJudgeResults.length">
              <div class="auto-judge-results">
                <el-collapse v-model="autoTestJudgeActiveNames">
                  <el-collapse-item
                    v-for="entry in autoTestJudgeResults"
                    :key="entry.index"
                    :name="String(entry.index)"
                    class="auto-judge-collapse-item"
                    :style="{ borderLeftColor: autoJudgeEntryColor(entry) }"
                  >
                    <template slot="title">
                      <div class="auto-judge-collapse-title">
                        <strong>{{ $t('m.AutoJudge_TestCase', { index: entry.index + 1 }) }}</strong>
                        <el-tag size="mini" :type="autoJudgeEntryTagType(entry)">{{ autoJudgeEntryLabel(entry) }}</el-tag>
                      </div>
                    </template>
                    <div class="auto-judge-case-details">
                      <div class="auto-judge-detail">
                        <strong>{{ $t('m.AutoJudge_Input') }}</strong>
                        <pre>{{ entry.userInput }}</pre>
                      </div>
                      <div class="auto-judge-detail">
                        <strong>{{ $t('m.AutoJudge_ExpectedOutput') }}</strong>
                        <pre>{{ entry.expectedOutput }}</pre>
                      </div>
                      <template v-if="entry.result">
                        <div class="auto-judge-result-meta">
                          <span v-if="entry.result.time != null"><i class="el-icon-time"></i> {{ $t('m.AutoJudge_Time') }}: {{ entry.result.time }}ms</span>
                          <span v-if="entry.result.memory != null"><i class="el-icon-cpu"></i> {{ $t('m.AutoJudge_Memory') }}: {{ entry.result.memory }}KB</span>
                        </div>
                        <div v-if="entry.result.userOutput != null" class="auto-judge-detail">
                          <strong>{{ $t('m.AutoJudge_ActualOutput') }}</strong>
                          <pre>{{ entry.result.userOutput }}</pre>
                        </div>
                        <div v-if="entry.result.stderr" class="auto-judge-detail auto-judge-stderr">
                          <strong>{{ $t('m.AutoJudge_Stderr') }}</strong>
                          <pre>{{ entry.result.stderr }}</pre>
                        </div>
                      </template>
                      <div v-if="entry.error" class="auto-judge-request-error">{{ $t('m.AutoJudge_RequestFailed') }}: {{ $t('m.AutoJudge_FailedDetails') }}</div>
                    </div>
                  </el-collapse-item>
                </el-collapse>
              </div>
            </template>
            <template v-else-if="testJudgeRes.status == -10">
              <div class="tj-res-tab mt-10">
                <el-alert
                  :title="$t('m.Non_Test_Judge_Tips')"
                  type="info"
                  center
                  :closable="false"
                  show-icon
                >
                </el-alert>
              </div>
            </template>
            <template v-else-if="testJudgeRes.status != -2">
              <div class="tj-res-tab">
                <el-alert
                  class="mt-10"
                  :type="getResultStausType(testJudgeRes.problemJudgeMode,testJudgeRes.status)"
                  :closable="false"
                  show-icon
                >
                  <template slot="title">
                    <span class="status-title">{{ getResultStatusName(testJudgeRes.problemJudgeMode,
                      testJudgeRes.status,
                      testJudgeRes.expectedOutput!=null) }}
                      <template v-if="equalsExpectedOuput != null">
                        {{ "("+ $t('m.Pass_Test_Case')+ " "+equalsExpectedOuput+")" }}
                      </template>
                    </span>
                  </template>
                  <template slot>
                    <div style="display:flex">
                      <div style="margin-right:15px">
                        <span class="color-gray mr-5"><i class="el-icon-time"></i></span>
                        <span class="color-gray mr-5">{{ $t('m.Time' )}}</span>
                        <span v-if="testJudgeRes.time!=null">{{testJudgeRes.time}}ms</span>
                        <span v-else>--ms</span>
                      </div>
                      <div>
                        <span
                          style="vertical-align: sub;"
                          class="color-gray mr-5"
                        >
                          <svg
                            data-v-79a9c93e=""
                            focusable="false"
                            viewBox="0 0 1025 1024"
                            fill="currentColor"
                            width="1.2em"
                            height="1.2em"
                            aria-hidden="true"
                          >
                            <path
                              d="M448.98 92.52V92.67l.37 40.46v62.75h125.5V92.52h81.22v103.36h33.12c76.08 0 137.9 61.05 139.12 136.84l.02 2.3v33.12h103.36v80.84l-40.6.37h-62.76v91.05h103.36v81.21H828.33v67.58c0 76.08-61.06 137.9-136.84 139.12l-2.3.02h-33.12v103.36h-80.84l-.37-40.6v-62.76H449.25l-.27 103.36h-80.84V828.33h-33.12c-76.08 0-137.9-61.06-139.12-136.84l-.02-2.3v-67.58H92.52v-80.83l40.6-.38h62.76v-91.15l-103.36-.27v-80.47l40.6-.37h62.76v-33.12c0-76.08 61.05-137.9 136.84-139.12l2.3-.02h33.12V92.52h80.84zM689.2 277.1H335.02c-32 0-57.93 25.93-57.93 57.93v354.17c0 32 25.93 57.93 57.93 57.93h354.17c32 0 57.93-25.94 57.93-57.93V335.02c0-32-25.94-57.93-57.93-57.93zm-73.73 91.05a40.6 40.6 0 0 1 40.6 40.6v206.72a40.6 40.6 0 0 1-40.6 40.6H408.75a40.6 40.6 0 0 1-40.6-40.6V408.75a40.6 40.6 0 0 1 40.6-40.6zm-40.6 81.16H449.3v125.55h125.55V449.3z"
                              transform="translate(1)"
                            >
                            </path>
                          </svg>
                        </span>
                        <span class="color-gray mr-5">{{ $t('m.Memory' )}}</span>
                        <span v-if="testJudgeRes.memory!=null">{{testJudgeRes.memory}}KB</span>
                        <span v-else>--KB</span>
                      </div>
                    </div>
                    <div v-if="testJudgeRes.stderr">
                      {{ testJudgeRes.stderr }}
                    </div>
                    <div
                      v-if="testJudgeRes.problemJudgeMode == 'spj' 
                          && (testJudgeRes.status == 0 || testJudgeRes.status == -1)"
                      style="font-weight: 700;"
                    >
                      {{ $t('m.Problem_Uncertain_Answer') }}
                    </div>
                  </template>
                </el-alert>
              </div>
              <div class="tj-res-tab">
                <div class="tj-res-item">
                  <span class="name">{{ $t('m.Test_Input') }}</span>
                  <span class="value">
                    <el-input
                      type="textarea"
                      class="textarea"
                      :readonly="true"
                      resize="none"
                      :autosize="{ minRows: 1, maxRows: 4}"
                      v-model="testJudgeRes.userInput"
                    >
                    </el-input>
                  </span>
                </div>
                <div
                  class="tj-res-item"
                  v-if="testJudgeRes.expectedOutput!=null"
                >
                  <span class="name">{{ $t('m.Expected_Output') }}</span>
                  <span class="value">
                    <el-input
                      type="textarea"
                      :readonly="true"
                      resize="none"
                      :autosize="{ minRows: 1, maxRows: 4}"
                      class="textarea"
                      v-model="testJudgeRes.expectedOutput"
                    >
                    </el-input>
                  </span>
                </div>
                <div class="tj-res-item">
                  <span class="name">{{ $t('m.Real_Output') }}</span>
                  <span class="value">
                    <el-input
                      type="textarea"
                      class="textarea"
                      :readonly="true"
                      resize="none"
                      :autosize="{ minRows: 1, maxRows: 4}"
                      v-model="testJudgeRes.userOutput"
                    >
                    </el-input>
                  </span>
                </div>
              </div>
            </template>
            <template v-else>
              <div class="tj-res-tab mt-10">
                <el-card>
                  <div slot="header">
                    <span class="ce-title">{{ $t('m.Compilation_Failed') }}</span>
                  </div>
                  <div style="color: #f90;font-weight: 600;">
                    <pre>{{ testJudgeRes.stderr }}</pre>
                  </div>
                </el-card>
              </div>
            </template>
          </div>
        </el-tab-pane>
        <el-tab-pane>
          <span slot="label" class="test-action-tabs">
            <el-tag
              type="success"
              class="tj-btn"
              @click="submitTestJudge"
              effect="plain"
            >
              <i class="el-icon-video-play"> {{ $t('m.Running_Test') }}</i>
            </el-tag>
            <el-button
              v-if="autoSampleJudgeEnabled"
              type="warning"
              size="small"
              icon="el-icon-cpu"
              class="auto-judge-button"
              :loading="autoTestJudgeLoading"
              :disabled="!isAuthenticated || !problemTestCase || !problemTestCase.length"
              @click.stop.prevent="runAllSampleTests"
            >{{ $t('m.ProblemTools_AutoSampleJudge') }}</el-button>
          </span>
          <template v-if="!isAuthenticated">
            <div class="tj-res-tab mt-10">
              <el-alert
                :title="$t('m.Please_login_first')"
                type="warning"
                center
                :closable="false"
                show-icon
              >
              </el-alert>
            </div>
          </template>
        </el-tab-pane>
      </el-tabs>
    </el-drawer>
  </div>
</template>
<script>
import utils from "@/common/utils";
import api from "@/common/api";
import myMessage from "@/common/message";
import { codemirror, CodeMirror } from "vue-codemirror-lite";
import { JUDGE_STATUS, JUDGE_STATUS_RESERVE } from "@/common/constants";
import { CF_LANGUAGE_GROUPS, THEME_LANGUAGE_GROUPS } from "@/common/problemLanguageCatalogs";

// 风格对应的样式
import "codemirror/theme/monokai.css";
import "codemirror/theme/solarized.css";
import "codemirror/theme/material.css";
import "codemirror/theme/idea.css";
import "codemirror/theme/eclipse.css";
import "codemirror/theme/base16-dark.css";
import "codemirror/theme/cobalt.css";
import "codemirror/theme/dracula.css";

// highlightSelectionMatches
import "codemirror/addon/scroll/annotatescrollbar.js";
import "codemirror/addon/search/matchesonscrollbar.js";
import "codemirror/addon/dialog/dialog.js";
import "codemirror/addon/dialog/dialog.css";
import "codemirror/addon/search/searchcursor.js";
import "codemirror/addon/search/search.js";
import "codemirror/addon/search/match-highlighter.js";

// mode
import "codemirror/mode/clike/clike.js";
import "codemirror/mode/python/python.js";
import "codemirror/mode/pascal/pascal.js"; //pascal
import "codemirror/mode/go/go.js"; //go
import "codemirror/mode/d/d.js"; //d
import "codemirror/mode/haskell/haskell.js"; //haskell
import "codemirror/mode/mllike/mllike.js"; //OCaml
import "codemirror/mode/perl/perl.js"; //perl
import "codemirror/mode/php/php.js"; //php
import "codemirror/mode/ruby/ruby.js"; //ruby
import "codemirror/mode/rust/rust.js"; //rust
import "codemirror/mode/javascript/javascript.js"; //javascript
import "codemirror/mode/fortran/fortran.js"; //fortran

// active-line.js
import "codemirror/addon/selection/active-line.js";

// foldGutter
import "codemirror/addon/fold/foldgutter.css";
import "codemirror/addon/fold/foldgutter.js";

import "codemirror/addon/edit/matchbrackets.js";
import "codemirror/addon/edit/matchtags.js";
import "codemirror/addon/edit/closetag.js";
import "codemirror/addon/edit/closebrackets.js";
import "codemirror/addon/fold/brace-fold.js";
import "codemirror/addon/fold/indent-fold.js";
import "codemirror/addon/hint/show-hint.css";
import "codemirror/addon/hint/show-hint.js";
import "codemirror/addon/hint/anyword-hint.js";
import 'codemirror/addon/hint/javascript-hint'
import "codemirror/addon/selection/mark-selection.js";

export default {
  name: "CodeMirror",
  components: {
    codemirror,
  },
  props: {
    value: {
      type: String,
      default: "",
    },
    languages: {
      type: Array,
      default: () => {
        return ["C", "C++", "Java", "Python3", "Python2"];
      },
    },
    language: {
      type: String,
      default: "C",
    },
    height:{
      type:Number,
      default: 550
    },
    theme: {
      type: String,
      default: "solarized",
    },
    fontSize: {
      type: String,
      default: "14px",
    },
    fontLigatures: {
      type: Boolean,
      default: true,
    },
    tabSize: {
      type: Number,
      default: 4,
    },
    openTestCaseDrawer: {
      type: Boolean,
      default: false,
    },
    renderCodeEditor: { type: Boolean, default: true },
    betterThemeLanguageSelect: { type: Boolean, default: false },
    betterCfLanguageSelect: { type: Boolean, default: false },
    autoSampleJudgeEnabled: { type: Boolean, default: false },
    autoSampleJudgeExpansion: { type: String, default: 'firstFailed' },
    isCodeforcesProblem: { type: Boolean, default: false },
    hasProblemData: { type: Boolean, default: true },
    allowUnavailableLanguages: { type: Boolean, default: false },
    externalEditor: { type: Object, default: null },
    pid: {
      type: Number,
    },
    type: {
      type: String,
      default: "public",
    },
    problemTestCase: {
      type: Array,
    },
    isAuthenticated: {
      type: Boolean,
      default: false,
    },
    isRemoteJudge: {
      type: Boolean,
      default: false,
    },
    openFocusMode: {
      type: Boolean,
      default: false,
    },
    submitDisabled: {
      type: Boolean,
      default: false,
    },
  },
  beforeCreate() {
    this._controlsBoundEditor = null
  },
  data() {
    return {
      languageCascaderProps: { expandTrigger: 'hover', emitPath: false },
      options: {
        // codemirror options
        tabSize: this.tabSize,
        mode: "text/x-csrc",
        theme: "solarized",
        // 显示行号
        lineNumbers: true,
        line: true,
        // 代码折叠
        foldGutter: true,
        gutters: ["CodeMirror-linenumbers", "CodeMirror-foldgutter"],
        lineWrapping: true,
        // 选中文本自动高亮，及高亮方式
        styleSelectedText: true,
        showCursorWhenSelecting: true,
        highlightSelectionMatches: { showToken: /\w/, annotateScrollbar: true },
        // extraKeys: { Ctrl: 'autocomplete' }, //自定义快捷键
        matchBrackets: true, //括号匹配
        indentUnit: this.tabSize, //一个块（编辑语言中的含义）应缩进多少个空格
        styleActiveLine: true,
        autoCloseBrackets: true,
        autoCloseTags: true,
        hintOptions: {
          // 当匹配只有一项的时候是否自动补全
          completeSingle: false,
        },
      },
      mode: {
        C: "text/x-csrc",
        'C++': 'text/x-c++src',
        Python3: 'python',
        Python2: 'python',
        Java: 'text/x-java',
        Pascal: 'text/x-pascal',
        txt: 'text/plain',
        cpp: 'text/x-c++src',
        c: 'text/x-csrc',
        py: 'python',
        pas: 'text/x-pascal',
        java: 'text/x-java'
      },
      themes: [
        { label: "monokai", value: "monokai" },
        { label: "solarized", value: "solarized" },
        { label: "material", value: "material" },
        { label: "idea", value: "idea" },
        { label: "eclipse", value: "eclipse" },
        { label: "base16_dark", value: "base16-dark" },
        { label: "cobalt", value: "cobalt" },
        { label: "dracula", value: "dracula" },
      ],
      fontSizes: ["12px", "14px", "16px", "18px", "20px"],
      testJudgeActiveTab: "input",
      userInput: "",
      expectedOutput: null,
      testJudgeRes: {
        status: -10,
        problemJudgeMode: "default",
      },
      testJudgeKey: null,
      testJudgeLoding: false,
      refreshStatus: null,
      equalsExpectedOuput: null,
      autoTestJudgeResults: [],
      autoTestJudgeActiveNames: [],
      autoTestJudgeLoading: false,
      autoTestJudgeRunId: 0,
      autoTestJudgeTimer: null,
      autoTestJudgeWaitResolve: null
    };
  },
  mounted() {
    utils.getLanguages().then((languages) => {
      const entries = Array.isArray(languages) ? languages : []
      const mode = {};
      entries.forEach((lang) => {
        if (lang && lang.name) mode[lang.name] = lang.contentType;
      });
      this.mode = mode;
      if (this.mode[this.language] && this.editor) {
        this.editor.setOption('mode', this.mode[this.language]);
      }
    }).catch(() => {});
    if (this.renderCodeEditor || this.externalEditor) this.initializeEditorControls();
  },
  methods: {
    initializeEditorControls() {
      const editor = this.editor
      if (!editor) return
      if (this.mode[this.language]) editor.setOption('mode', this.mode[this.language])
      editor.setOption('theme', this.theme)
      editor.setSize('100%', this.height)
      if (this._controlsBoundEditor !== editor) {
        editor.on('inputRead', this.handleInputRead)
        this._controlsBoundEditor = editor
      }
      this.$nextTick(() => {
        if (this.editor) this.editor.refresh()
      })
    },
    handleInputRead(instance, changeObj) {
      if (!changeObj.text || !changeObj.text.length) return
      const text = changeObj.text[0]
      const lastCharacter = text.charAt(text.length - 1)
      if ((lastCharacter >= 'a' && lastCharacter <= 'z') || (lastCharacter >= 'A' && lastCharacter <= 'Z')) {
        instance.showHint({ completeSingle: false })
      }
      // if (/\w|\./g.test(changeObj.text) && changeObj.origin !== "complete") {
      //   instance.showHint({
      //     hint: CodeMirror.hint.anyword,
      //     completeSingle: false,
      //     range: 1000, // 附近多少行代码匹配
      //   });
      // }
    },
    onEditorCodeChange(newCode) {
      this.$emit("update:value", newCode);
    },
    onLangChange(newVal) {
      if (this.editor) this.editor.setOption("mode", this.mode[newVal]);
      this.$emit("changeLang", newVal);
    },
    onThemeChange(newTheme) {
      if (this.editor) this.editor.setOption("theme", newTheme);
      this.$emit("changeTheme", newTheme);
    },
    onFontSizeChange(fontSize) {
      this.fontSize = fontSize;
      this.$nextTick(() => {
        if (this.editor) this.editor.refresh();
      })
      this.$emit("update:fontSize", fontSize);
    },
    onFontLigaturesChange(enabled) {
      this.$emit('update:fontLigatures', enabled)
    },
    onTabSizeChange(tabSize) {
      this.tabSize = tabSize;
      this.$emit("update:tabSize", tabSize);
      if (this.editor) {
        this.editor.setOption("tabSize", tabSize);
        this.editor.setOption("indentUnit", tabSize);
      }
    },
    onResetClick() {
      this.$emit("resetCode");
    },
    onUploadFile() {
      document.getElementById("file-uploader").click();
    },
    onUploadFileDone() {
      let f = document.getElementById("file-uploader").files[0];
      let fileReader = new window.FileReader();
      let self = this;
      fileReader.onload = function (e) {
        var text = e.target.result;
        self.editor.setValue(text);
        document.getElementById("file-uploader").value = "";
      };
      fileReader.readAsText(f, "UTF-8");
    },
    addTestCaseToTestJudge(input, output, index) {
      this.userInput = input;
      this.expectedOutput = output;
      this.problemTestCase[index]["active"] = true;
    },
    getResultStausType(problemJudgeMode, status) {
      if (problemJudgeMode == "spj" && (status == 0 || status == -1)) {
        return "success";
      }
      return this.status.type;
    },
    getResultStatusName(problemJudgeMode, status, hasExpectedOutput) {
      if (problemJudgeMode == "spj" && (status == 0 || status == -1)) {
        return "Success";
      }
      if (status == 0 && !hasExpectedOutput) {
        return "Success";
      }
      return this.status.statusName;
    },

    submitTestJudge() {
      if (this.autoTestJudgeLoading) return;
      if (!this.isAuthenticated) {
        myMessage.warning(this.$i18n.t("m.Please_login_first"));
        this.$store.dispatch("changeModalStatus", { visible: true });
        return;
      }

      if (this.value.trim() === "") {
        myMessage.error(this.$i18n.t("m.Code_can_not_be_empty"));
        return;
      }

      if (this.value.length > 65535) {
        myMessage.error(this.$i18n.t("m.Code_Length_can_not_exceed_65535"));
        return;
      }
      this.autoTestJudgeResults = [];
      let data = {
        pid: this.pid,
        language: this.language,
        code: this.value,
        type: this.type,
        userInput: this.userInput,
        expectedOutput: this.expectedOutput,
        mode: this.mode[this.language],
        isRemoteJudge: this.isRemoteJudge,
      };
      api.submitTestJudge(data).then(
        (res) => {
          this.testJudgeKey = res.data.data;
          this.testJudgeActiveTab = "result";
          this.testJudgeLoding = true;
          this.checkTestJudgeStatus();
        },
        (err) => {
          this.testJudgeActiveTab = "input";
        }
      );
    },
    checkTestJudgeStatus() {
      // 使用setTimeout避免一些问题
      if (this.refreshStatus) {
        // 如果之前的提交状态检查还没有停止,则停止,否则将会失去timeout的引用造成无限请求
        clearTimeout(this.refreshStatus);
      }
      const checkStatus = () => {
        api.getTestJudgeResult(this.testJudgeKey).then(
          (res) => {
            let resData = res.data.data;
            const waitingStatuses = [
              JUDGE_STATUS_RESERVE.Pending,
              JUDGE_STATUS_RESERVE.Compiling,
              JUDGE_STATUS_RESERVE.Judging,
              JUDGE_STATUS_RESERVE.Submitting
            ];
            if (!waitingStatuses.includes(Number(resData.status))) {
              // 评测进入终态
              this.testJudgeRes = resData;
              this.equalsExpectedOuput = null;
              if (resData.status == JUDGE_STATUS_RESERVE["ac"]) {
                let size = this.problemTestCase.length;
                for (let i = 0; i < size; i++) {
                  let example = this.problemTestCase[i];
                  if (
                    example.input == this.testJudgeRes.userInput &&
                    example.output == this.testJudgeRes.expectedOutput
                  ) {
                    this.equalsExpectedOuput = i + 1;
                  }
                }
              }
              this.testJudgeLoding = false;
              clearTimeout(this.refreshStatus);
            } else {
              this.refreshStatus = setTimeout(checkStatus, 3000);
            }
          },
          (res) => {
            this.testJudgeLoding = false;
            clearTimeout(this.refreshStatus);
          }
        );
      };
      // API 有冷却，评测结果每 3 秒轮询一次。
      this.refreshStatus = setTimeout(checkStatus, 3000);
    },
    async runAllSampleTests() {
      if (!this.isAuthenticated) {
        myMessage.warning(this.$i18n.t("m.Please_login_first"));
        this.$store.dispatch("changeModalStatus", { visible: true });
        return;
      }
      if (this.value.trim() === "") {
        myMessage.error(this.$i18n.t("m.Code_can_not_be_empty"));
        return;
      }
      if (this.value.length > 65535) {
        myMessage.error(this.$i18n.t("m.Code_Length_can_not_exceed_65535"));
        return;
      }
      const examples = Array.isArray(this.problemTestCase) ? this.problemTestCase : [];
      if (!examples.length) {
        myMessage.warning(this.$i18n.t('m.AutoJudge_NoSamples'));
        return;
      }
      if (this.autoTestJudgeLoading) return;

      const runId = ++this.autoTestJudgeRunId;
      this.autoTestJudgeActiveNames = [];
      this.autoTestJudgeResults = examples.map((example, index) => ({
        index,
        userInput: String(example && example.input != null ? example.input : ''),
        expectedOutput: String(example && example.output != null ? example.output : ''),
        state: 'pending',
        result: null,
        error: false,
        testJudgeKey: null
      }));
      this.testJudgeActiveTab = 'result';
      this.autoTestJudgeLoading = true;

      try {
        for (const entry of this.autoTestJudgeResults) {
          if (runId !== this.autoTestJudgeRunId) return;
          try {
            entry.state = 'judging';
            const response = await api.submitTestJudge({
              pid: this.pid,
              language: this.language,
              code: this.value,
              type: this.type,
              userInput: entry.userInput,
              expectedOutput: entry.expectedOutput,
              mode: this.mode[this.language],
              isRemoteJudge: this.isRemoteJudge
            });
            const body = response && response.data;
            const testJudgeKey = body && body.data;
            if (testJudgeKey === undefined || testJudgeKey === null || testJudgeKey === '') {
              throw new Error('Missing online judge key');
            }
            entry.testJudgeKey = testJudgeKey;
            const result = await this.pollAutoSampleResult(testJudgeKey, runId);
            if (runId !== this.autoTestJudgeRunId) return;
            if (result) {
              entry.result = result;
              entry.state = 'done';
            }
          } catch (error) {
            if (runId === this.autoTestJudgeRunId) {
              entry.error = true;
              entry.state = 'failed';
            }
            // The shared API interceptor already reports non-200 responses.
            break;
          }
        }
      } finally {
        if (runId === this.autoTestJudgeRunId) {
          this.applyAutoSampleJudgeExpansion(runId);
          this.autoTestJudgeLoading = false;
        }
      }
    },
    applyAutoSampleJudgeExpansion(runId) {
      if (runId !== this.autoTestJudgeRunId) return;
      const entries = this.autoTestJudgeResults;
      const failedEntries = entries.filter(entry => this.isAutoSampleJudgeFailed(entry));
      let expandedEntries = [];
      switch (this.autoSampleJudgeExpansion) {
        case 'always':
          expandedEntries = entries;
          break;
        case 'never':
          expandedEntries = [];
          break;
        case 'failed':
          expandedEntries = failedEntries;
          break;
        case 'first':
          expandedEntries = entries.slice(0, 1);
          break;
        case 'firstFailed':
        default:
          expandedEntries = failedEntries.slice(0, 1);
          break;
      }
      this.autoTestJudgeActiveNames = expandedEntries.map(entry => String(entry.index));
    },
    isAutoSampleJudgeFailed(entry) {
      if (entry.error) return true;
      if (!entry.result) return false;
      const status = Number(entry.result.status);
      if (status === JUDGE_STATUS_RESERVE.ac) return false;
      if (entry.result.problemJudgeMode === 'spj' && status === JUDGE_STATUS_RESERVE.wa) return false;
      return true;
    },
    async pollAutoSampleResult(testJudgeKey, runId) {
      const pendingStatuses = [
        JUDGE_STATUS_RESERVE.Pending,
        JUDGE_STATUS_RESERVE.Compiling,
        JUDGE_STATUS_RESERVE.Judging,
        JUDGE_STATUS_RESERVE.Submitting
      ];
      while (runId === this.autoTestJudgeRunId) {
        await new Promise((resolve) => {
          this.autoTestJudgeWaitResolve = resolve;
          this.autoTestJudgeTimer = setTimeout(() => {
            this.autoTestJudgeTimer = null;
            this.autoTestJudgeWaitResolve = null;
            resolve();
          }, 3000);
        });
        if (runId !== this.autoTestJudgeRunId) return null;
        const response = await api.getTestJudgeResult(testJudgeKey);
        const body = response && response.data;
        const result = body && body.data ? body.data : body;
        if (!result || result.status === undefined || result.status === null) {
          throw new Error('Invalid online judge result');
        }
        if (pendingStatuses.includes(Number(result.status))) continue;
        return result;
      }
      return null;
    },
    autoJudgeEntryLabel(entry) {
      if (entry.state === 'pending') return this.$t('m.AutoJudge_Pending');
      if (entry.state === 'judging') return this.$t('m.AutoJudge_Judging');
      if (entry.error) return this.$t('m.AutoJudge_RequestFailed');
      const resultStatus = entry.result && JUDGE_STATUS[entry.result.status];
      return resultStatus ? resultStatus.name : String(entry.result && entry.result.status || '—');
    },
    autoJudgeEntryTagType(entry) {
      if (entry.state === 'pending') return 'warning';
      if (entry.state === 'judging') return 'primary';
      if (entry.error) return 'danger';
      const status = entry.result && JUDGE_STATUS[entry.result.status];
      if (status && status.type === 'success') return 'success';
      if (status && status.type === 'warning') return 'warning';
      if (status && status.type === 'info') return 'info';
      return 'danger';
    },
    autoJudgeEntryColor(entry) {
      if (entry.state === 'pending') return '#e6a23c';
      if (entry.state === 'judging') return '#409eff';
      if (entry.error) return '#f56c6c';
      const status = entry.result && JUDGE_STATUS[entry.result.status];
      return status ? status.rgb : '#909399';
    },
    closeDrawer() {
      this.$emit("update:openTestCaseDrawer", false);
    },
    getUserLastAccepetedCode() {
      this.$emit("getUserLastAccepetedCode");
    },
    switchFocusMode(isOpen) {
      this.$emit("switchFocusMode", isOpen);
    },
  },
  computed: {
    useCascaderLanguageSelect() {
      if (!this.hasProblemData) return false
      if (this.isCodeforcesProblem) return this.betterCfLanguageSelect
      return this.betterThemeLanguageSelect && !this.isRemoteJudge
    },
    languageCascaderOptions() {
      const allowed = new Set((this.languages || []).map(language => String(language)))
      const groups = this.isCodeforcesProblem ? CF_LANGUAGE_GROUPS : THEME_LANGUAGE_GROUPS
      return groups.map((group, index) => {
        const children = group.languages.map(language => ({
          value: language,
          label: language,
          disabled: !this.allowUnavailableLanguages && !allowed.has(language)
        }))
        return {
          value: `language-group-${index}`,
          label: group.label,
          disabled: !children.some(option => !option.disabled),
          children
        }
      })
    },
    editor() {
      // Keep the current editor API compatible with the existing controls.
      return this.externalEditor || (this.$refs.myEditor && this.$refs.myEditor.editor);
    },
    currentLanguage() {
      return this.language;
    },
    status() {
      return {
        type: JUDGE_STATUS[this.testJudgeRes.status].type,
        statusName: JUDGE_STATUS[this.testJudgeRes.status].name,
        color: JUDGE_STATUS[this.testJudgeRes.status].rgb,
      };
    },
    supportFocusMode() {
      return utils.supportFocusMode(this.$route.name);
    },
  },
  watch: {
    height(newVal){
      if (!this.editor) return
      this.editor.setSize('100%', newVal);
      this.$nextTick(() => {
        if (this.editor) this.editor.refresh();
      })
    },
    theme(newVal) {
      if (this.editor) this.editor.setOption("theme", newVal)
    },
    renderCodeEditor() {
      this.$nextTick(() => { if (this.renderCodeEditor || this.externalEditor) this.initializeEditorControls() })
    },
    externalEditor() {
      this.$nextTick(() => { if (this.renderCodeEditor || this.externalEditor) this.initializeEditorControls() })
    },
    userInput(newVal, oldVal) {
      this.expectedOutput = null;
      for (let example of this.problemTestCase) {
        if (example.input == newVal) {
          example["active"] = true;
          this.expectedOutput = example.output;
        } else {
          example["active"] = false;
        }
      }
    },
  },
  beforeDestroy() {
    clearTimeout(this.refreshStatus);
    this.autoTestJudgeRunId += 1;
    if (this.autoTestJudgeTimer) clearTimeout(this.autoTestJudgeTimer);
    if (this.autoTestJudgeWaitResolve) this.autoTestJudgeWaitResolve();
  },
};
</script>

<style scoped>
.header {
  margin-bottom: 10px;
  margin-right: 5px;
  margin-left: 5px;
}
.header .left-adjust {
  width: 170px;
  margin-left: 5px;
}
.setting-title {
  border-bottom: 1px solid #f3f3f6;
  color: #000;
  font-weight: 700;
  padding: 10px 0;
}
.setting-item {
  display: flex;
  padding: 15px 0 0;
}
.setting-item-name {
  flex: 2;
  color: #333;
  font-weight: 700;
  font-size: 13px;
  margin-top: 7px;
}
.setting-item-value {
  width: 140px;
  margin-left: 15px;
  flex: 5;
}

.select-row {
  margin-top: 4px;
}
/deep/.el-drawer__body {
  border: 1px solid rgb(240, 240, 240);
}
.tj-btn {
  font-size: 13px;
  font-weight: 600;
  border: 1px solid #32ca99;
}
.tj-btn:hover {
  background-color: #d5f1eb;
}
.test-action-tabs { display:inline-flex; align-items:center; gap:8px; }
.auto-judge-button { vertical-align:middle; }
.auto-judge-results { margin-top:12px; }
.auto-judge-collapse-item { margin-bottom:8px; padding-left:10px; border-left:3px solid var(--hoj-border, #dcdfe6); }
.auto-judge-collapse-title { display:flex; align-items:center; justify-content:space-between; gap:12px; width:100%; padding-right:12px; color:var(--hoj-text, #303133); }
.auto-judge-case-details { display:flex; flex-direction:column; gap:12px; color:var(--hoj-text, #303133); }
.auto-judge-detail { min-width:0; }
.auto-judge-detail strong { display:block; margin-bottom:5px; color:var(--hoj-text-secondary, #606266); font-size:12px; }
.auto-judge-detail pre { margin:0; padding:9px 11px; overflow:auto; border:1px solid var(--hoj-border, #ebeef5); border-radius:4px; background:var(--hoj-code-bg, rgba(127,127,127,.08)); color:var(--hoj-text, #303133); font-family:monospace; font-size:12px; line-height:1.5; white-space:pre-wrap; word-break:break-word; }
.auto-judge-result-meta { display:flex; flex-wrap:wrap; gap:14px; color:var(--hoj-text-secondary, #606266); font-size:12px; }
.auto-judge-request-error { color:var(--el-color-danger, #f56c6c); font-size:12px; }
.tj-test-tag {
  margin-right: 15px;
  cursor: pointer;
}
.tj-test-tag:hover {
  font-weight: 600;
}
.tj-res-tab {
  padding-right: 15px;
}
.tj-res-item {
  display: flex;
  margin-top: 10px;
}
.tj-res-item .name {
  flex: 2;
  text-align: center;
  line-height: 34px;
  font-size: 12px;
}
.tj-res-item .value {
  flex: 10;
}
/deep/.el-textarea__inner[readonly] {
  background-color: #f7f8f9 !important;
}
.color-gray {
  color: #999;
}
.mr-5 {
  margin-right: 5px;
}
.mt-10 {
  margin-top: 10px;
}
@media screen and (max-width: 768px) {
  .select-row span {
    margin-right: 2px;
  }
  .tj-res-item .name {
    flex: 2;
  }
  .tj-res-item .value {
    flex: 5;
  }
}
@media screen and (min-width: 768px) {
  .select-row span {
    margin-right: 3px;
  }
  .fl-right {
    float: right;
  }
}
/deep/.el-tabs__content {
  position: absolute;
  top: 40px;
  bottom: 2px;
  left: 0;
  right: 0;
  overflow-y: auto;
}
/deep/.el-card__header {
  padding: 10px 25px;
  background-color: antiquewhite;
}
.ce-title {
  color: rgb(255, 153, 0);
  font-size: 15px;
  font-weight: 600;
}
.status-title {
  font-size: 15px;
  font-weight: 700;
}
</style>

<style>
@media screen and (max-width: 992px) {
  .CodeMirror{
    height: 550px;
  }
}
.cm-s-monokai .cm-matchhighlight {
  background-color: rgba(73, 72, 62, 0.99);
}
.cm-s-solarized .cm-matchhighlight {
  background-color: #d7d4f0;
}
.cm-s-material .cm-matchhighlight {
  background-color: rgba(128, 203, 196, 0.2);
}
</style>
