<template>
  <div :class="bodyClass" class="smart-hoj-scoped">
    <div id="problem-main">
      <!--problem main-->
      <el-row class="problem-box" 
        :id="'problem-box' + '-' + $route.name">
        <el-col
          :sm="24"
          :md="12"
          :lg="12"
          class="problem-left"
          :id="'problem-left'+'-'+ $route.name"
        >
          <el-tabs
            v-model="activeName"
            type="border-card"
            @tab-click="handleClickTab"
          >
            <el-tab-pane
              name="problemDetail"
              v-loading="loading"
            >
              <span slot="label"><i class="fa fa-list-alt">
                  {{ $t('m.Problem_Description') }}</i>
              </span>
              <div
                :padding="10"
                shadow
                :id="'js-left'+'-'+ $route.name"
                class="js-left"
              >
                <div
                  slot="header"
                  class="panel-title"
                >
                  <span>{{ problemData.problem.title }}</span><br />
                  <div class="problem-tag">
                    <span v-if="problemData.problem.isFileIO"
                      style="padding-right: 10px">
                      <el-popover
                        placement="bottom"
                        trigger="hover"
                      >
                      <el-tag
                          slot="reference"
                          size="medium"
                          type="warning"
                          style="cursor: pointer;"
                          effect="dark"
                      ><i class="el-icon-document"> {{ $t('m.File_IO') }}</i>
                      </el-tag>
                      <table style="white-space: nowrap;">
                        <tbody>
                          <tr>
                            <td align="right" style="padding-right: 10px">
                            <strong>{{ $t('m.Input_File') }}</strong>
                            </td>
                            <td>{{ problemData.problem.ioReadFileName }}</td>
                          </tr>
                          <tr>
                            <td align="right" style="padding-right: 10px">
                              <strong>{{ $t('m.Output_File') }}</strong>
                            </td>
                            <td>{{ problemData.problem.ioWriteFileName }}</td>
                          </tr>
                        </tbody>
                      </table>
                      </el-popover>
                    </span>
                    <span v-if="contestID && !contestEnded">
                      <el-tag
                        effect="plain"
                        size="medium"
                      >{{
                        $t('m.Contest_Problem')
                      }}</el-tag>
                    </span>
                    <span
                      v-else-if="problemData.tags.length > 0 && defaultShowTags"
                    >
                      <el-tag
                        v-for="(tag, index) in problemData.tags"
                        :key="index"
                        size="small"
                        :color="tag.color ? tag.color : '#409eff'"
                        effect="dark"
                        style="margin-right:5px;margin-top:2px"
                      >{{ tag.name }}</el-tag>
                    </span>
                    <span
                      v-else-if="problemData.tags.length > 0"
                    >
                      <el-popover
                        placement="right-start"
                        width="60"
                        trigger="hover"
                      >
                        <el-tag
                          slot="reference"
                          size="medium"
                          type="primary"
                          style="cursor: pointer;"
                          effect="plain"
                        >{{ $t('m.Show_Tags') }} <i class="el-icon-caret-bottom"></i></el-tag>
                        <el-tag
                          v-for="(tag, index) in problemData.tags"
                          :key="index"
                          size="small"
                          :color="tag.color ? tag.color : '#409eff'"
                          effect="dark"
                          style="margin-right:5px;margin-top:2px"
                        >{{ tag.name }}</el-tag>
                      </el-popover>
                    </span>
                    <span
                      v-else-if="problemData.tags.length == 0"
                    >
                      <el-tag
                        effect="plain"
                        size="medium"
                      >{{
                        $t('m.No_tag')
                      }}</el-tag>
                    </span>
                  </div>
                  
                  <div class="problem-menu">
                    <span v-if="isAuthenticated && problemFavoriteFeatureEnabled">
                      <el-link
                        type="primary"
                        :underline="false"
                        :disabled="favoriteLoading"
                        @click="toggleProblemFavorite"
                      ><i :class="problemData.favorited ? 'el-icon-star-on' : 'el-icon-star-off'"
                          aria-hidden="true"
                        ></i>
                        {{ problemData.favorited ? $t('m.Remove_Favorite') : $t('m.Add_Favorite') }}</el-link>
                    </span>
                    <span v-if="isShowProblemDiscussion">
                      <el-link
                        type="primary"
                        :underline="false"
                        @click="goProblemDiscussion"
                      ><i
                          class="fa fa-comments"
                          aria-hidden="true"
                        ></i>
                        {{ $t('m.Problem_Discussion') }}</el-link>
                    </span>
                    <span>
                      <el-link
                        type="primary"
                        :underline="false"
                        @click="graphVisible = !graphVisible"
                      ><i
                          class="fa fa-pie-chart"
                          aria-hidden="true"
                        ></i>
                        {{ $t('m.Statistic') }}</el-link>
                    </span>
                    <span>
                      <el-link
                        type="primary"
                        :underline="false"
                        @click="goProblemSubmission"
                      ><i
                          class="fa fa-bars"
                          aria-hidden="true"
                        ></i>
                        {{ $t('m.Solutions') }}</el-link>
                    </span>
                  </div>
                  <div class="question-intr">
                    <template v-if="!isCFProblem">
                      <span>{{ $t('m.Time_Limit') }}：C/C++
                        {{ problemData.problem.timeLimit }}MS，{{
                          $t('m.Other')
                        }}
                        {{ problemData.problem.timeLimit * 2 }}MS</span><br />
                      <span>{{ $t('m.Memory_Limit') }}：C/C++
                        {{ problemData.problem.memoryLimit }}MB，{{
                          $t('m.Other')
                        }}
                        {{ problemData.problem.memoryLimit * 2 }}MB</span><br />
                    </template>

                    <template v-else>
                      <span>{{ $t('m.Time_Limit') }}：{{
                          problemData.problem.timeLimit
                        }}MS</span>
                      <br />
                      <span>{{ $t('m.Memory_Limit') }}：{{
                          problemData.problem.memoryLimit
                        }}MB</span><br />
                    </template>
                    <template v-if="problemData.problem.difficulty != null">
                      <span>{{ $t('m.Level') }}：<span
                          class="el-tag el-tag--small"
                          :style="getLevelColor(problemData.problem.difficulty)"
                        >{{
                            getLevelName(problemData.problem.difficulty)
                          }}</span></span>
                      <br />
                    </template>
                    <template v-if="problemData.problem.type == 1">
                      <span>{{ $t('m.Score') }}：{{ problemData.problem.ioScore }}
                      </span>
                      <span
                        v-if="!contestID"
                        style="margin-left:5px;"
                      >
                        {{ $t('m.OI_Rank_Score') }}：{{
                          calcOIRankScore(
                            problemData.problem.ioScore,
                            problemData.problem.difficulty
                          )
                        }}(0.1*{{ $t('m.Score') }}+2*{{ $t('m.Level') }})
                      </span>
                      <br />
                    </template>

                    <template v-if="problemData.problem.author">
                      <span>{{ $t('m.Created') }}：<el-link
                          type="info"
                          class="author-name"
                          @click="goUserHome(problemData.problem.author)"
                        >{{ problemData.problem.author }}</el-link></span><br />
                    </template>
                    <el-button
                      v-if="problemToolsConfig.cphEnabled"
                      size="small"
                      type="primary"
                      plain
                      icon="el-icon-upload2"
                      class="cph-import-button my-mini-button"
                      :loading="cphImporting"
                      :disabled="!cphTests.length"
                      @click="importToCPH"
                    >{{ cphImporting ? $t('m.ProblemTools_Importing') : $t('m.ProblemTools_CphImport') }}</el-button>
                    <div v-if="wikiTutorials.length" class="wiki-tutorial-links">
                      <div class="wiki-tutorial-heading"><i class="el-icon-reading"></i> {{ $t('m.Wiki_RelatedTutorials') }}</div>
                      <div v-for="tutorial in wikiTutorials" :key="tutorial.id" class="wiki-tutorial-item">
                        <i class="el-icon-document"></i>
                        <router-link :to="getWikiArticleHref(tutorial)">{{ tutorial.title }}</router-link>
                      </div>
                    </div>
                  </div>
                </div>

                <div id="problem-content">
                  <template v-if="problemData.problem.description">
                    <p class="title section-title">
                      <span>{{ $t('m.Description') }}</span>
                      <a v-if="problemToolsConfig.copyMarkdownEnabled" class="copy" :title="$t('m.ProblemTools_CopyDescription')" :aria-label="$t('m.ProblemTools_CopyDescription')" v-clipboard:copy="problemData.problem.description" v-clipboard:success="onCopy" v-clipboard:error="onCopyError"><i class="el-icon-document-copy"></i></a>
                    </p>
                    <Markdown
                      class="md-content"
                      :isAvoidXss="problemData.problem.gid != null"
                      :content="problemData.problem.description">
                    </Markdown>
                  </template>

                  <template v-if="problemData.problem.input">
                    <p class="title section-title">
                      <span>{{ $t('m.Input') }}</span>
                      <a v-if="problemToolsConfig.copyMarkdownEnabled" class="copy" :title="$t('m.ProblemTools_CopyInput')" :aria-label="$t('m.ProblemTools_CopyInput')" v-clipboard:copy="problemData.problem.input" v-clipboard:success="onCopy" v-clipboard:error="onCopyError"><i class="el-icon-document-copy"></i></a>
                    </p>
                    <Markdown
                      class="md-content"
                      :isAvoidXss="problemData.problem.gid != null"
                      :content="problemData.problem.input">
                    </Markdown>
                  </template>

                  <template v-if="problemData.problem.output">
                    <p class="title section-title">
                      <span>{{ $t('m.Output') }}</span>
                      <a v-if="problemToolsConfig.copyMarkdownEnabled" class="copy" :title="$t('m.ProblemTools_CopyOutput')" :aria-label="$t('m.ProblemTools_CopyOutput')" v-clipboard:copy="problemData.problem.output" v-clipboard:success="onCopy" v-clipboard:error="onCopyError"><i class="el-icon-document-copy"></i></a>
                    </p>
                    <Markdown
                      class="md-content"
                      :isAvoidXss="problemData.problem.gid != null"
                      :content="problemData.problem.output">
                    </Markdown>
                  </template>

                  <template v-if="problemData.problem.examples">
                    <div
                      v-for="(example, index) of problemData.problem.examples"
                      :key="index"
                    >
                      <div class="flex-container example">
                        <div class="example-input">
                          <p class="title">
                            {{ $t('m.Sample_Input') }} {{ index + 1 }}
                            <a
                              class="copy"
                              v-clipboard:copy="example.input"
                              v-clipboard:success="onCopy"
                              v-clipboard:error="onCopyError"
                            >
                              <i class="el-icon-document-copy"></i>
                            </a>
                          </p>
                          <pre>{{ example.input }}</pre>
                        </div>
                        <div class="example-output">
                          <p class="title">
                            {{ $t('m.Sample_Output') }} {{ index + 1 }}
                            <a
                              class="copy"
                              v-clipboard:copy="example.output"
                              v-clipboard:success="onCopy"
                              v-clipboard:error="onCopyError"
                            >
                              <i class="el-icon-document-copy"></i>
                            </a>
                          </p>
                          <pre>{{ example.output }}</pre>
                        </div>
                      </div>
                    </div>
                  </template>

                  <template v-if="problemData.problem.hint">
                    <p class="title section-title">
                      <span>{{ $t('m.Hint') }}</span>
                      <a v-if="problemToolsConfig.copyMarkdownEnabled" class="copy" :title="$t('m.ProblemTools_CopyHint')" :aria-label="$t('m.ProblemTools_CopyHint')" v-clipboard:copy="problemData.problem.hint" v-clipboard:success="onCopy" v-clipboard:error="onCopyError"><i class="el-icon-document-copy"></i></a>
                    </p>
                    <Markdown
                      class="hint-content"
                      :isAvoidXss="problemData.problem.gid != null"
                      :content="problemData.problem.hint">
                    </Markdown>
                  </template>

                  <template v-if="problemData.problem.source && !contestID">
                    <p class="title">{{ $t('m.Source') }}</p>
                    <template v-if="problemData.problem.gid != null">
                      <p
                      class="md-content"
                      v-dompurify-html="problemData.problem.source"
                      ></p>
                    </template>
                    <template v-else>
                      <p
                      class="md-content"
                      v-html="problemData.problem.source"
                      ></p>
                    </template>
                  </template>
                </div>
              </div>
            </el-tab-pane>
            <el-tab-pane name="mySubmission">
              <span slot="label"><i class="el-icon-time"></i> {{ $t('m.My_Submission') }}</span>
              <template v-if="!isAuthenticated">
                <div
                  style="margin:20px 0px;margin-left:-20px;"
                  id="js-submission"
                >
                  <el-alert
                    :title="$t('m.Please_login_first')"
                    type="warning"
                    center
                    :closable="false"
                    :description="$t('m.Login_to_view_your_submission_history')"
                    show-icon
                  >
                  </el-alert>
                </div>
              </template>
              <template v-else>
                <div
                  style="margin-right:10px;"
                  id="js-submission"
                >
                  <vxe-table
                    align="center"
                    :data="mySubmissions"
                    stripe
                    auto-resize
                    border="inner"
                    :loading="loadingTable"
                  >
                    <vxe-table-column
                      :title="$t('m.Submit_Time')"
                      min-width="96"
                    >
                      <template v-slot="{ row }">
                        <span>
                          <el-tooltip
                            :content="row.submitTime | localtime"
                            placement="top"
                          >
                            <span>{{ row.submitTime | fromNow }}</span>
                          </el-tooltip>
                        </span>
                      </template>
                    </vxe-table-column>
                    <vxe-table-column
                      field="status"
                      :title="$t('m.Status')"
                      min-width="160"
                    >
                      <template v-slot="{ row }">
                        <span :class="getStatusColor(row.status)">{{
                          JUDGE_STATUS[row.status].name
                        }}</span>
                      </template>
                    </vxe-table-column>
                    <vxe-table-column
                      :title="$t('m.Time')"
                      min-width="96"
                    >
                      <template v-slot="{ row }">
                        <span>{{ submissionTimeFormat(row.time) }}</span>
                      </template>
                    </vxe-table-column>
                    <vxe-table-column
                      :title="$t('m.Memory')"
                      min-width="96"
                    >
                      <template v-slot="{ row }">
                        <span>{{ submissionMemoryFormat(row.memory) }}</span>
                      </template>
                    </vxe-table-column>
                    <vxe-table-column
                      :title="$t('m.Score')"
                      min-width="64"
                      v-if="problemData.problem.type == 1"
                    >
                      <template v-slot="{ row }">
                        <template v-if="contestID && row.score != null">
                          <el-tag
                            effect="plain"
                            size="medium"
                            :type="JUDGE_STATUS[row.status]['type']"
                          >{{ row.score }}</el-tag>
                        </template>
                        <template v-else-if="row.score != null">
                          <el-tooltip placement="top">
                            <div slot="content">
                              {{ $t('m.Problem_Score') }}：{{
                                row.score != null ? row.score : $t('m.Unknown')
                              }}<br />{{ $t('m.OI_Rank_Score') }}：{{
                                row.oiRankScore != null
                                  ? row.oiRankScore
                                  : $t('m.Unknown')
                              }}<br />
                              {{
                                $t('m.OI_Rank_Calculation_Rule')
                              }}：(score*0.1+difficulty*2)
                            </div>
                            <el-tag
                              effect="plain"
                              size="medium"
                              :type="JUDGE_STATUS[row.status]['type']"
                            >{{ row.score }}</el-tag>
                          </el-tooltip>
                        </template>
                        <template v-else-if="
                            row.status == JUDGE_STATUS_RESERVE['Pending'] ||
                              row.status == JUDGE_STATUS_RESERVE['Compiling'] ||
                              row.status == JUDGE_STATUS_RESERVE['Judging']
                          ">
                          <el-tag
                            effect="plain"
                            size="medium"
                            :type="JUDGE_STATUS[row.status]['type']"
                          >
                            <i class="el-icon-loading"></i>
                          </el-tag>
                        </template>
                        <template v-else>
                          <el-tag
                            effect="plain"
                            size="medium"
                            :type="JUDGE_STATUS[row.status]['type']"
                          >--</el-tag>
                        </template>
                      </template>
                    </vxe-table-column>
                    <vxe-table-column
                      field="language"
                      :title="$t('m.Language')"
                      show-overflow
                      min-width="130"
                    >
                      <template v-slot="{ row }">
                        <el-tooltip
                          class="item"
                          effect="dark"
                          :content="$t('m.View_submission_details')"
                          placement="top"
                        >
                          <el-button
                            type="text"
                            @click="showSubmitDetail(row)"
                          >{{ row.language }}</el-button>
                        </el-tooltip>
                      </template>
                    </vxe-table-column>
                  </vxe-table>
                  <Pagination
                    :total="mySubmission_total"
                    :page-size="mySubmission_limit"
                    @on-change="getMySubmission"
                    :current.sync="mySubmission_currentPage"
                  ></Pagination>
                </div>
              </template>
            </el-tab-pane>

            <el-tab-pane
              v-if="isAuthenticated && cfSessionFeatureEnabled && isCfSessionProblem"
              name="cfSession"
            >
              <span slot="label"><i class="el-icon-key"></i> {{ $t('m.CfSession_Title') }}</span>
              <div class="cf-session-panel">
                <p class="cf-session-description">{{ $t('m.CfSession_Description') }}</p>
                <el-alert
                  :title="cfSessionConfigured ? $t('m.CfSession_Configured') : $t('m.CfSession_NotConfigured')"
                  :type="cfSessionConfigured ? 'success' : 'info'"
                  :closable="false"
                  show-icon
                />
                <el-form class="cf-session-form" @submit.native.prevent="saveCfSession">
                  <el-form-item :label="$t('m.CfSession_CookieLabel')" required>
                    <el-input
                      v-model="cfSessionInput"
                      type="password"
                      show-password
                      autocomplete="new-password"
                      :placeholder="$t('m.CfSession_CookiePlaceholder')"
                      @keyup.enter.native="saveCfSession"
                    />
                  </el-form-item>
                  <div class="cf-session-actions">
                    <el-button
                      v-if="cfSessionConfigured"
                      type="danger"
                      plain
                      :loading="cfSessionDeleting"
                      :disabled="cfSessionSaving"
                      @click="deleteCfSession"
                    >{{ $t('m.CfSession_Delete') }}</el-button>
                    <el-button
                      type="primary"
                      :loading="cfSessionSaving"
                      :disabled="cfSessionDeleting || !cfSessionInput.trim()"
                      @click="saveCfSession"
                    >{{ $t('m.CfSession_Save') }}</el-button>
                  </div>
                </el-form>
              </div>
            </el-tab-pane>

            <el-tab-pane
              name="extraFile"
              v-if="userExtraFile"
            >
              <span slot="label"><i class="fa fa-file-code-o"> {{ $t('m.Problem_Annex') }}</i>
              </span>
              <div id="js-extraFile">
                <el-divider></el-divider>
                <div>
                  <el-tag
                    :key="index"
                    v-for="(value, key, index) in userExtraFile"
                    class="extra-file"
                    :disable-transitions="false"
                    @click="showExtraFileContent(key, value)"
                  >
                    <i class="fa fa-file-code-o"> {{ key }}</i>
                  </el-tag>
                </div>
                <el-divider></el-divider>

                <div
                  class="markdown-body"
                  v-if="fileContent"
                >
                  <h3>
                    {{ fileName }}
                    <el-button
                      type="primary"
                      icon="el-icon-download"
                      size="small"
                      circle
                      @click="downloadExtraFile"
                      class="file-download"
                    ></el-button>
                  </h3>
                  <pre v-highlight="fileContent"><code class="c++"></code></pre>
                </div>
              </div>
            </el-tab-pane>

            <el-tab-pane v-if="aiDebugPaneVisible" name="aiDebug">
              <span slot="label"><i class="el-icon-cpu"></i> {{ $t('m.Feature_AiDebug') }}</span>
              <div
                class="ai-debug-panel"
                v-loading="debugStatusLoading || debugSessionCreating || debugDiagnosisLoading || debugDeepLoading || debugFeedbackSending"
              >
                <el-alert
                  v-if="debugError"
                  class="ai-debug-alert"
                  type="error"
                  :closable="false"
                  show-icon
                  :title="debugError"
                ></el-alert>

                <div class="ai-debug-overview" v-if="debugStatus">
                  <el-tag type="warning" effect="plain">
                    {{ $t('m.Debug_FailureCount', { count: debugStatus.failureCount }) }}
                  </el-tag>
                  <el-tag v-if="debugQuotaRemaining !== undefined" type="info">
                    {{ $t('m.Debug_Quota', { count: debugQuotaRemaining, total: debugQuotaTotal }) }}
                  </el-tag>
                  <el-tag v-if="debugSessionId" type="success">
                    {{ $t('m.Debug_ActiveSession', { id: debugSessionId }) }}
                  </el-tag>
                </div>

                <template v-if="debugStatus && !debugStatus.hasActiveSession">
                  <el-alert
                    class="ai-debug-alert"
                    type="info"
                    :closable="false"
                    show-icon
                    :title="$t(debugCanCreateSession ? 'm.Debug_NoSession' : 'm.Debug_NotAvailable')"
                  ></el-alert>
                  <el-button
                    type="primary"
                    icon="el-icon-cpu"
                    :disabled="!debugCanCreateSession"
                    :loading="debugSessionCreating"
                    @click="createDebugSession"
                  >{{ $t('m.Debug_CreateSession') }}</el-button>
                </template>

                <template v-else-if="debugSessionId">
                  <el-alert
                    v-if="debugGenerationPending"
                    class="ai-debug-alert"
                    type="info"
                    :closable="false"
                    show-icon
                    :title="$t(debugDiagnosisStatus === 'PENDING_DIAGNOSIS' ? 'm.Debug_Queued' : 'm.Debug_Running')"
                  ></el-alert>

                  <template v-if="debugDiagnosis">
                    <el-card v-if="debugDiagnosis.questions && debugDiagnosis.questions.length" shadow="never" class="ai-debug-card">
                      <div slot="header" class="ai-debug-card-title"><i class="el-icon-question"></i> {{ $t('m.Debug_Questions') }}</div>
                      <ol class="ai-debug-questions">
                        <li v-for="(question, index) in debugList(debugDiagnosis.questions)" :key="`debug-question-${index}`">{{ formatDebugItem(question) }}</li>
                      </ol>
                    </el-card>
                    <el-card v-if="debugDiagnosis.hint" shadow="never" class="ai-debug-card">
                      <div slot="header" class="ai-debug-card-title"><i class="el-icon-light-rain"></i> {{ $t('m.Debug_Hint') }}</div>
                      <p>{{ formatDebugItem(debugDiagnosis.hint) }}</p>
                    </el-card>
                    <el-card v-if="debugDiagnosis.encouragement" shadow="never" class="ai-debug-card">
                      <div slot="header" class="ai-debug-card-title"><i class="el-icon-star-on"></i> {{ $t('m.Debug_Encouragement') }}</div>
                      <p>{{ formatDebugItem(debugDiagnosis.encouragement) }}</p>
                    </el-card>
                    <el-card v-if="debugDiagnosis.next_step" shadow="never" class="ai-debug-card">
                      <div slot="header" class="ai-debug-card-title"><i class="el-icon-right"></i> {{ $t('m.Debug_NextStep') }}</div>
                      <p>{{ formatDebugItem(debugDiagnosis.next_step) }}</p>
                    </el-card>
                  </template>
                  <el-alert
                    v-else-if="!debugGenerationPending"
                    class="ai-debug-alert"
                    type="info"
                    :closable="false"
                    show-icon
                    :title="$t('m.Debug_NoDiagnosis')"
                  ></el-alert>

                  <el-card shadow="never" class="ai-debug-card ai-debug-deep-card">
                    <div slot="header" class="ai-debug-deep-heading">
                      <span class="ai-debug-card-title"><i class="el-icon-document"></i> {{ $t('m.Debug_DeepDiagnosis') }}</span>
                      <el-button
                        v-if="!debugDeepDiagnosis"
                        size="mini"
                        type="primary"
                        plain
                        icon="el-icon-more"
                        :loading="debugDeepLoading"
                        @click="fetchDebugDeepDiagnosis(true)"
                      >{{ $t('m.Debug_RequestDeep') }}</el-button>
                    </div>
                    <el-alert
                      v-if="debugDeepGenerationPending"
                      class="ai-debug-alert"
                      type="info"
                      :closable="false"
                      show-icon
                      :title="$t(debugDeepStatus === 'PENDING_DIAGNOSIS' ? 'm.Debug_Queued' : 'm.Debug_Running')"
                    ></el-alert>
                    <template v-if="debugDeepDiagnosis">
                      <el-tag v-if="debugDeepDiagnosis.level" size="small" type="warning" effect="plain">{{ $t('m.Debug_Level') }}: {{ debugDeepDiagnosis.level }}</el-tag>
                      <div v-if="debugDeepDiagnosis.advice" class="ai-debug-deep-advice">{{ formatDebugItem(debugDeepDiagnosis.advice) }}</div>
                      <el-collapse v-if="debugDeepDiagnosis.checkpoints && debugDeepDiagnosis.checkpoints.length" class="ai-debug-collapse">
                        <el-collapse-item
                          v-for="(checkpoint, index) in debugList(debugDeepDiagnosis.checkpoints)"
                          :key="`debug-checkpoint-${index}`"
                          :name="`checkpoint-${index}`"
                          :title="checkpoint.title || `${$t('m.Debug_Checkpoint')} ${index + 1}`"
                        >
                          <p v-if="checkpoint.question"><strong>{{ $t('m.Debug_Question') }}:</strong> {{ formatDebugItem(checkpoint.question) }}</p>
                          <p v-if="checkpoint.guidance">{{ formatDebugItem(checkpoint.guidance) }}</p>
                          <p v-if="checkpoint.expected">{{ formatDebugItem(checkpoint.expected) }}</p>
                          <p v-if="checkpoint.detail">{{ formatDebugItem(checkpoint.detail) }}</p>
                        </el-collapse-item>
                      </el-collapse>
                      <div v-if="debugDeepDiagnosis.common_mistakes && debugDeepDiagnosis.common_mistakes.length" class="ai-debug-list-section">
                        <h4>{{ $t('m.Debug_CommonMistakes') }}</h4>
                        <ul><li v-for="(item, index) in debugList(debugDeepDiagnosis.common_mistakes)" :key="`debug-mistake-${index}`">{{ formatDebugItem(item) }}</li></ul>
                      </div>
                      <div v-if="debugDeepDiagnosis.boundary_conditions && debugDeepDiagnosis.boundary_conditions.length" class="ai-debug-list-section">
                        <h4>{{ $t('m.Debug_BoundaryConditions') }}</h4>
                        <ul><li v-for="(item, index) in debugList(debugDeepDiagnosis.boundary_conditions)" :key="`debug-boundary-${index}`">{{ formatDebugItem(item) }}</li></ul>
                      </div>
                      <div v-if="debugDeepDiagnosis.code_review_questions && debugDeepDiagnosis.code_review_questions.length" class="ai-debug-list-section">
                        <h4>{{ $t('m.Debug_CodeReviewQuestions') }}</h4>
                        <ul><li v-for="(item, index) in debugList(debugDeepDiagnosis.code_review_questions)" :key="`debug-review-${index}`">{{ formatDebugItem(item) }}</li></ul>
                      </div>
                      <p v-if="debugDeepDiagnosis.encouragement" class="ai-debug-encouragement">{{ debugDeepDiagnosis.encouragement }}</p>
                    </template>
                  </el-card>

                  <el-card shadow="never" class="ai-debug-card ai-debug-feedback-card">
                    <div slot="header" class="ai-debug-card-title"><i class="el-icon-chat-dot-round"></i> {{ $t('m.Debug_FeedbackTitle') }}</div>
                    <el-input
                      v-model="debugFeedbackText"
                      type="textarea"
                      :rows="3"
                      maxlength="2000"
                      show-word-limit
                      :placeholder="$t('m.Debug_FeedbackPlaceholder')"
                    ></el-input>
                    <div class="ai-debug-actions">
                      <el-button
                        type="primary"
                        :disabled="!debugFeedbackText.trim()"
                        :loading="debugFeedbackSending"
                        @click="sendDebugFeedback"
                      >{{ $t('m.Debug_SendFeedback') }}</el-button>
                    </div>
                  </el-card>
                </template>
              </div>
            </el-tab-pane>

            <el-tab-pane v-if="hasProblemData" name="aiGuide">
              <span slot="label"><i class="el-icon-guide"></i> {{ $t('m.Feature_AiGuide') }}</span>
              <div class="ai-guide-panel" v-loading="aiGuideStatusLoading || aiGuideUnlocking || aiGuidePseudocodeUnlocking">
                <el-alert
                  v-if="aiGuideError"
                  class="ai-guide-alert"
                  type="error"
                  :closable="false"
                  show-icon
                  :title="aiGuideError"
                ></el-alert>

                <template v-if="aiGuideData">
                  <div class="ai-guide-quota">
                    <el-tag v-if="aiGuideData.dailyLimit !== undefined" type="info">
                      {{ $t('m.AiGuide_DailyLimit', { count: aiGuideData.dailyLimit }) }}
                    </el-tag>
                    <el-tag v-if="aiGuideData.remaining !== undefined" :type="Number(aiGuideData.remaining) > 0 ? 'success' : 'danger'">
                      {{ $t('m.AiGuide_Remaining', { count: aiGuideData.remaining }) }}
                    </el-tag>
                  </div>

                  <el-alert
                    v-if="!aiGuideData.unlocked"
                    class="ai-guide-alert"
                    type="warning"
                    :closable="false"
                    show-icon
                    :title="$t('m.AiGuide_ProblemLocked')"
                  ></el-alert>
                  <el-button
                    v-if="!aiGuideData.unlocked"
                    type="primary"
                    icon="el-icon-unlock"
                    :disabled="!(Number(aiGuideData.remaining) > 0) || aiGuideAnyPending"
                    :loading="aiGuideUnlocking || aiGuideAnyPending"
                    @click="requestAiGuide"
                  >{{ $t('m.AiGuide_UnlockProblem') }}</el-button>
                  <el-alert
                    v-if="!aiGuideData.unlocked && !(Number(aiGuideData.remaining) > 0)"
                    class="ai-guide-alert"
                    type="warning"
                    :closable="false"
                    show-icon
                    :title="$t('m.AiGuide_LimitReached')"
                  ></el-alert>

                  <el-alert
                    v-if="aiGuideGenerationPending"
                    class="ai-guide-alert"
                    type="info"
                    :closable="false"
                    show-icon
                    :title="$t('m.AiGuide_Running')"
                  ></el-alert>

                  <template v-else-if="aiGuideData.unlocked && aiGuideData.status === 'NOT_STARTED'">
                    <el-alert
                      class="ai-guide-alert"
                      type="info"
                      :closable="false"
                      show-icon
                      :title="$t('m.AiGuide_NotStarted')"
                    ></el-alert>
                    <el-button
                      type="primary"
                      icon="el-icon-magic-stick"
                      :disabled="!(Number(aiGuideData.remaining) > 0)"
                      :loading="aiGuideUnlocking"
                      @click="requestAiGuide"
                    >{{ $t('m.AiGuide_Generate') }}</el-button>
                    <el-alert
                      v-if="!(Number(aiGuideData.remaining) > 0)"
                      class="ai-guide-alert"
                      type="warning"
                      :closable="false"
                      show-icon
                      :title="$t('m.AiGuide_LimitReached')"
                    ></el-alert>
                  </template>

                  <template v-else-if="aiGuideData.status === 'COMPLETED'">
                    <template v-if="aiGuideSteps.length || aiGuideData.hasPseudocode">
                      <el-steps :active="aiGuideStepIndex" finish-status="success" simple class="ai-guide-steps">
                        <el-step
                          v-for="(step, index) in aiGuideSteps"
                          :key="`guide-${index}`"
                          :title="$t('m.AiGuide_StepNumber', { number: index + 1 })"
                        ></el-step>
                        <el-step
                          v-if="aiGuideData.hasPseudocode"
                          key="guide-pseudocode"
                          :title="$t('m.AiGuide_Pseudocode')"
                        ></el-step>
                      </el-steps>
                      <el-card shadow="never" class="ai-guide-step-card">
                        <template v-if="currentAiGuideIsPseudocode">
                          <div class="ai-guide-step-title">
                            <el-tag type="primary" effect="plain">{{ $t('m.AiGuide_StepNumber', { number: aiGuideStepIndex + 1 }) }}</el-tag>
                            <h3>{{ $t('m.AiGuide_Pseudocode') }}</h3>
                          </div>
                          <template v-if="aiGuideData.pseudocodeUnlocked">
                            <pre class="ai-guide-pseudocode"><code>{{ aiGuideData.pseudocode || '' }}</code></pre>
                          </template>
                          <template v-else>
                            <el-alert
                              class="ai-guide-alert"
                              type="info"
                              :closable="false"
                              show-icon
                              :title="$t('m.AiGuide_PseudocodeLocked')"
                            ></el-alert>
                            <el-alert
                              v-if="aiGuideAnyPending && !aiGuideGenerationPending"
                              class="ai-guide-alert"
                              type="info"
                              :closable="false"
                              show-icon
                              :title="$t('m.AiGuide_Running')"
                            ></el-alert>
                            <el-button
                              type="primary"
                              icon="el-icon-unlock"
                              :disabled="!(Number(aiGuideData.remaining) > 0) || aiGuideAnyPending"
                              :loading="aiGuidePseudocodeUnlocking || (aiGuideAnyPending && !aiGuideGenerationPending)"
                              @click="requestAiGuidePseudocode"
                            >{{ $t('m.AiGuide_UnlockPseudocode') }}</el-button>
                            <el-alert
                              v-if="!(Number(aiGuideData.remaining) > 0)"
                              class="ai-guide-alert"
                              type="warning"
                              :closable="false"
                              show-icon
                              :title="$t('m.AiGuide_LimitReached')"
                            ></el-alert>
                          </template>
                        </template>
                        <template v-else>
                          <div class="ai-guide-step-title">
                            <el-tag type="primary" effect="plain">{{ $t('m.AiGuide_StepNumber', { number: aiGuideStepIndex + 1 }) }}</el-tag>
                            <h3>{{ currentAiGuideStep.title }}</h3>
                          </div>
                          <el-card shadow="never" class="ai-guide-question-card">
                            <div slot="header" class="ai-guide-subheading"><i class="el-icon-question"></i> {{ $t('m.AiGuide_Question') }}</div>
                            <Markdown :content="currentAiGuideStep.question || ''"></Markdown>
                          </el-card>
                          <el-card v-if="aiGuideThoughtVisible" shadow="never" class="ai-guide-thought-card">
                            <div slot="header" class="ai-guide-subheading"><i class="el-icon-chat-line-round"></i> {{ $t('m.AiGuide_Thought') }}</div>
                            <Markdown :content="currentAiGuideStep.thought || ''"></Markdown>
                          </el-card>
                          <div class="ai-guide-actions">
                            <el-button
                              v-if="!aiGuideThoughtVisible"
                              type="primary"
                              icon="el-icon-view"
                              @click="aiGuideThoughtVisible = true"
                            >{{ $t('m.AiGuide_ShowThought') }}</el-button>
                            <template v-else>
                              <el-button v-if="aiGuideStepIndex > 0" @click="previousAiGuideStep">{{ $t('m.AiGuide_PreviousStep') }}</el-button>
                              <el-button v-if="aiGuideStepIndex < aiGuideTotalSteps - 1" type="primary" @click="nextAiGuideStep">{{ $t('m.AiGuide_NextStep') }}<i class="el-icon-arrow-right el-icon--right"></i></el-button>
                              <el-button v-else type="success" plain @click="restartAiGuide">{{ $t('m.AiGuide_Restart') }}</el-button>
                            </template>
                          </div>
                        </template>
                        <div v-if="currentAiGuideIsPseudocode" class="ai-guide-actions">
                          <el-button v-if="aiGuideStepIndex > 0" @click="previousAiGuideStep">{{ $t('m.AiGuide_PreviousStep') }}</el-button>
                          <el-button v-if="aiGuideStepIndex < aiGuideTotalSteps - 1" type="primary" @click="nextAiGuideStep">{{ $t('m.AiGuide_NextStep') }}<i class="el-icon-arrow-right el-icon--right"></i></el-button>
                          <el-button v-else type="success" plain @click="restartAiGuide">{{ $t('m.AiGuide_Restart') }}</el-button>
                        </div>
                      </el-card>
                    </template>
                    <el-alert
                      v-else
                      type="info"
                      :closable="false"
                      show-icon
                      :title="$t('m.AiGuide_Empty')"
                    ></el-alert>
                  </template>
                </template>
              </div>
            </el-tab-pane>
          </el-tabs>
        </el-col>
        <div
          class="problem-resize hidden-sm-and-down"
          :id="'js-center'+'-'+ $route.name"
          :title="$t('m.Shrink_Sidebar')"
        >
          <span>⋮</span>
          <span>
            <el-tooltip
              :content="
              toWatchProblem
                ? $t('m.View_Problem_Content')
                : $t('m.Only_View_Problem')
            "
              placement="right"
              v-if="!toResetWatch"
            >
              <el-button
                icon="el-icon-caret-right"
                circle
                class="right-fold fold"
                @click.stop="onlyWatchProblem"
                size="mini"
              ></el-button>
            </el-tooltip>
            <el-tooltip
              :content="$t('m.Put_away_the_full_screen_and_write_the_code')"
              placement="left"
              v-else
            >
              <el-button
                icon="el-icon-caret-left"
                circle
                class="left-fold fold"
                @click.stop="resetWatch(false)"
                size="mini"
              ></el-button>
            </el-tooltip>
          </span>
        </div>
        <el-col
          :sm="24"
          :md="12"
          :lg="12"
          class="problem-right"
          :id="'problem-right' + '-' + $route.name"
        >
          <el-card
            :padding="10"
            id="submit-code"
            shadow="always"
            class="submit-detail"
          >
            <CodeMirror
              :render-code-editor="!isMonacoSubmissionEditor"
              :external-editor="monacoEditorAdapter"
              :value.sync="code"
              :languages="problemData.languages"
              :language.sync="language"
              :theme.sync="theme"
              :height.sync="height"
              :fontSize.sync="fontSize"
              :font-ligatures.sync="fontLigatures"
              :better-theme-language-select="isThemeLanguageSelectProblem && problemToolsConfig.betterThemeLanguageSelect"
              :better-cf-language-select="isNonContestCodeforcesProblem && problemToolsConfig.betterCfLanguageSelect"
              :is-codeforces-problem="isNonContestCodeforcesProblem"
              :has-problem-data="hasProblemData"
              :auto-sample-judge-enabled="problemToolsConfig.autoSampleJudgeEnabled"
              :auto-sample-judge-expansion="problemToolsConfig.autoSampleJudgeExpansion"
              :allow-unavailable-languages="allowUnavailableLanguagesForCurrentProblem"
              :tabSize.sync="tabSize"
              @resetCode="onResetToTemplate"
              @changeTheme="onChangeTheme"
              @changeLang="onChangeLang"
              @getUserLastAccepetedCode="getUserLastAccepetedCode"
              @switchFocusMode="switchFocusMode"
              :openFocusMode.sync="openFocusMode"
              :openTestCaseDrawer.sync="openTestCaseDrawer"
              :problemTestCase="problemData.problem.examples"
              :pid="problemData.problem.id"
              :type="problemType"
              :isAuthenticated="isAuthenticated"
              :isRemoteJudge="problemData.problem.isRemote"
              :submitDisabled="submitDisabled"
            ></CodeMirror>
            <div v-if="isMonacoSubmissionEditor" :style="'line-height: 1.5;font-size:'+fontSize">
              <MonacoEditor
                ref="problemMonacoEditor"
                :value.sync="code"
                :language="language"
                :theme="theme"
                :height="height"
                :font-size="fontSize"
                :font-ligatures="fontLigatures"
                :tab-size="tabSize"
                @ready="onProblemMonacoReady"
              />
            </div>
            <div id="js-right-bottom">
              <el-row>
                <el-col
                  :sm="24"
                  :md="10"
                  :lg="10"
                  style="margin-top:4px;"
                >
                  <div v-if="!isAuthenticated">
                    <el-alert
                      type="info"
                      show-icon
                      effect="dark"
                      :closable="false"
                    >{{ $t('m.Please_login_first') }}</el-alert>
                  </div>
                  <div
                    class="status"
                    v-if="statusVisible"
                  >
                    <template v-if="result.status == JUDGE_STATUS_RESERVE['sf']">
                      <span>{{ $t('m.Status') }}:</span>
                      <el-tag
                        effect="dark"
                        :color="submissionStatus.color"
                        @click.native="reSubmit(submissionId)"
                      >
                        <i class="el-icon-refresh"></i>
                        {{ submissionStatus.text }}
                      </el-tag>
                    </template>
                    <template v-else-if="result.status == JUDGE_STATUS_RESERVE['snr']">
                      <el-alert
                        type="warning"
                        show-icon
                        effect="dark"
                        :closable="false"
                      >{{ $t('m.Submitted_Not_Result') }}</el-alert>
                    </template>
                    <template v-else-if="
                        !this.contestID ||
                          (this.contestID &&
                            ContestRealTimePermission &&
                            this.contestRuleType == RULE_TYPE.OI) ||
                          (this.contestID &&
                            this.contestRuleType == RULE_TYPE.ACM)
                      ">
                      <span style="font-size: 14px;font-weight: bolder;">{{ $t('m.Status') }}:</span>
                      <el-tooltip
                        class="item"
                        effect="dark"
                        :content="$t('m.View_submission_details')"
                        placement="top"
                      >
                        <el-tag
                          effect="dark"
                          class="submission-status"
                          :color="submissionStatus.color"
                          @click.native="submissionRoute"
                        >
                          <template v-if="this.result.status == JUDGE_STATUS_RESERVE['Pending'] 
                          || this.result.status == JUDGE_STATUS_RESERVE['Compiling'] 
                          || this.result.status == JUDGE_STATUS_RESERVE['Judging'] 
                          || this.result.status == JUDGE_STATUS_RESERVE['Submitting']">
                            <i class="el-icon-loading"></i> {{ submissionStatus.text }}
                          </template>
                          <template v-else-if="this.result.status == JUDGE_STATUS_RESERVE.ac">
                            <i class="el-icon-success"> {{ submissionStatus.text }}</i>
                          </template>
                          <template v-else-if="this.result.status == JUDGE_STATUS_RESERVE.pa">
                            <i class="el-icon-remove"> {{ submissionStatus.text }}</i>
                          </template>
                          <template v-else>
                            <i class="el-icon-error"> {{ submissionStatus.text }}</i>
                          </template>
                        </el-tag>
                      </el-tooltip>
                    </template>
                    <template v-else-if="
                        this.contestID &&
                          !ContestRealTimePermission &&
                          this.contestRuleType == RULE_TYPE.OI
                      ">
                      <el-alert
                        type="success"
                        show-icon
                        effect="dark"
                        :closable="false"
                      >{{ $t('m.Submitted_successfully') }}</el-alert>
                    </template>
                  </div>
                  <div v-else-if="
                      (!this.contestID ||
                        this.contestRuleType == RULE_TYPE.ACM) &&
                        problemData.myStatus == JUDGE_STATUS_RESERVE.ac
                    ">
                    <el-alert
                      type="success"
                      show-icon
                      effect="dark"
                      :closable="false"
                    >{{ $t('m.You_have_solved_the_problem') }}</el-alert>
                  </div>
                  <div v-else-if="
                      this.contestID &&
                        !ContestRealTimePermission &&
                        this.contestRuleType == RULE_TYPE.OI &&
                        submissionExists
                    ">
                    <el-alert
                      type="success"
                      show-icon
                      effect="dark"
                      :closable="false"
                    >{{ $t('m.You_have_submitted_a_solution') }}</el-alert>
                  </div>
                  <div v-if="contestEnded && !statusVisible">
                    <el-alert
                      type="warning"
                      show-icon
                      effect="dark"
                      :closable="false"
                    >{{ $t('m.Contest_has_ended') }}</el-alert>
                  </div>
                </el-col>

                <el-col
                  :sm="24"
                  :md="14"
                  :lg="14"
                  style="margin-top:4px;"
                >
                  <template v-if="captchaRequired">
                    <div class="captcha-container">
                      <el-tooltip
                        v-if="captchaRequired"
                        content="Click to refresh"
                        placement="top"
                      >
                        <img
                          :src="captchaSrc"
                          @click="getCaptchaSrc"
                        />
                      </el-tooltip>
                      <el-input
                        v-model="captchaCode"
                        class="captcha-code"
                      />
                    </div>
                  </template>
                  <el-button
                    type="primary"
                    icon="el-icon-edit-outline"
                    size="small"
                    :loading="submitting"
                    @click.native="submitCode"
                    :disabled="problemSubmitDisabled || submitted || submitDisabled"
                    class="fl-right"
                  >
                    <span v-if="submitting">{{ $t('m.Submitting') }}</span>
                    <span v-else>{{ $t('m.Submit') }}</span>
                  </el-button>
                  <el-tag
                    type="success"
                    :class="openTestCaseDrawer?'tj-btn active':'tj-btn non-active'"
                    @click.native="openTestJudgeDrawer"
                    v-if="!submitDisabled"
                    effect="plain"
                  >
                    <svg
                      t="1653665263421"
                      class="icon"
                      viewBox="0 0 1024 1024"
                      version="1.1"
                      xmlns="http://www.w3.org/2000/svg"
                      p-id="1656"
                      width="12"
                      height="12"
                      style="vertical-align: middle;"
                    >
                      <path
                        d="M1022.06544 583.40119c0 11.0558-4.034896 20.61962-12.111852 28.696576-8.077979 8.077979-17.639752 12.117992-28.690436 12.117992L838.446445 624.215758c0 72.690556-14.235213 134.320195-42.718941 184.89915l132.615367 133.26312c8.076956 8.065699 12.117992 17.634636 12.117992 28.690436 0 11.050684-4.034896 20.614503-12.117992 28.691459-7.653307 8.065699-17.209964 12.106736-28.690436 12.106736-11.475356 0-21.040199-4.041036-28.690436-12.106736L744.717737 874.15318c-2.124384 2.118244-5.308913 4.88424-9.558703 8.283664-4.259 3.3984-13.180184 9.463536-26.78504 18.171871-13.598716 8.715499-27.415396 16.473183-41.439808 23.276123-14.029528 6.797823-31.462572 12.966313-52.289923 18.49319-20.827351 5.517667-41.446971 8.28571-61.842487 8.28571L552.801776 379.38668l-81.611739 0 0 571.277058c-21.668509 0-43.250036-2.874467-64.707744-8.615215-21.473057-5.734608-39.960107-12.749372-55.476499-21.039175-15.518438-8.289804-29.541827-16.572444-42.077328-24.867364-12.541641-8.290827-21.781072-15.193027-27.739784-20.714787l-9.558703-8.93244L154.95056 998.479767c-8.500605 8.921183-18.699897 13.386892-30.606065 13.386892-10.201339 0-19.335371-3.40454-27.409257-10.202363-8.079002-7.652284-12.437264-17.10968-13.080923-28.372188-0.633427-11.263531 2.659573-21.143553 9.893324-29.647227l128.787178-144.727219c-24.650423-48.464805-36.980239-106.699114-36.980239-174.710091L42.738895 624.207571c-11.057847 0-20.61655-4.041036-28.690436-12.111852-8.079002-8.082072-12.120039-17.640776-12.120039-28.696576 0-11.050684 4.041036-20.61962 12.120039-28.689413 8.073886-8.072863 17.632589-12.107759 28.690436-12.107759l142.81466 0L185.553555 355.156836l-110.302175-110.302175c-8.074909-8.077979-12.113899-17.640776-12.113899-28.691459 0-11.04966 4.044106-20.61962 12.113899-28.690436 8.071839-8.076956 17.638729-12.123109 28.691459-12.123109 11.056823 0 20.612457 4.052293 28.692482 12.123109l110.302175 110.302175 538.128077 0 110.303198-110.302175c8.070816-8.076956 17.632589-12.123109 28.690436-12.123109 11.050684 0 20.617573 4.052293 28.689413 12.123109 8.077979 8.070816 12.119015 17.640776 12.119015 28.690436 0 11.050684-4.041036 20.614503-12.119015 28.691459l-110.302175 110.302175 0 187.448206 142.815683 0c11.0558 0 20.618597 4.034896 28.690436 12.113899 8.076956 8.069793 12.117992 17.638729 12.117992 28.683273l0 0L1022.06544 583.40119 1022.06544 583.40119zM716.021162 216.158085 307.968605 216.158085c0-56.526411 19.871583-104.667851 59.616796-144.414087 39.733956-39.746236 87.88256-59.611679 144.411017-59.611679 56.529481 0 104.678084 19.865443 144.413064 59.611679C696.156742 111.48921 716.021162 159.631674 716.021162 216.158085L716.021162 216.158085 716.021162 216.158085 716.021162 216.158085z"
                        p-id="1657"
                        :fill="openTestCaseDrawer?'#ffffff':'#67c23a'"
                      >
                      </path>
                    </svg>
                    <span style="vertical-align: middle;">
                      {{ $t('m.Online_Test') }}
                    </span>
                  </el-tag>
                </el-col>
              </el-row>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
    <ProblemHorizontalMenu
      v-if="showProblemHorizontalMenu"
      :pid.sync="problemData.problem.id" 
      :cid="contestID"
      :tid="trainingID"
      ref="problemHorizontalMenu"
      :gid="groupID">
    </ProblemHorizontalMenu>

    <el-dialog
      :visible.sync="graphVisible"
      width="400px"
    >
      <div id="pieChart-detail">
        <ECharts
          :options="largePie"
          :initOptions="largePieInitOpts"
        ></ECharts>
      </div>
      <div slot="footer">
        <el-button
          type="ghost"
          @click="graphVisible = false"
          size="small"
        >{{
          $t('m.Close')
        }}</el-button>
      </div>
    </el-dialog>

    <el-dialog
      :visible.sync="submitPwdVisible"
      width="340px"
    >
      <el-form>
        <el-form-item
          :label="$t('m.Enter_the_contest_password')"
          required
        >
          <el-input
            :placeholder="$t('m.Enter_the_contest_password')"
            v-model="submitPwd"
            show-password
          ></el-input>
        </el-form-item>
        <el-button
          type="primary"
          round
          style="margin-left:130px"
          @click="checkContestPassword"
        >
          {{ $t('m.Submit') }}
        </el-button>
      </el-form>
    </el-dialog>
  </div>
</template>

<script>
import { mapGetters, mapActions } from "vuex";
import storage from "@/common/storage";
import utils from "@/common/utils";
import {
  JUDGE_STATUS,
  CONTEST_STATUS,
  JUDGE_STATUS_RESERVE,
  buildProblemCodeAndSettingKey,
  buildIndividualLanguageAndSettingKey,
  RULE_TYPE,
} from "@/common/constants";
import { pie, largePie } from "./chartData";
import api from "@/common/api";
import axios from "axios";
import myMessage from "@/common/message";
import { getSelectedOj } from "@/common/oj";
import {
  bindPendingJudgeNotification,
  createPendingJudgeNotification,
  getNotificationSettings,
  removePendingJudgeNotification
} from '@/common/notificationSettings';
import {
  buildCphProblemPayload,
  getProblemToolsConfig,
  normalizeCphTests,
  PROBLEM_TOOLS_SETTINGS_EVENT
} from "@/common/problemTools";
import {
  CF_LANGUAGE_GROUPS,
  DEFAULT_CF_LANGUAGE,
  DEFAULT_THEME_LANGUAGE,
  THEME_LANGUAGE_GROUPS
} from "@/common/problemLanguageCatalogs";
import { getPageRepairConfig, PAGE_REPAIR_SETTINGS_EVENT } from "@/common/pageRepair";
import { isOjSpecialFeatureEnabled, OJ_SPECIAL_FEATURES_SETTINGS_EVENT } from '@/common/ojSpecialFeatures';
import { getWikiArticles, getWikiArticleHref, isOiwikiEnabled, isWikiAuthenticated, clearWikiInitialization } from '@/common/wiki';

const cphHttp = axios.create({ timeout: 10000 });
import { addCodeBtn } from "@/common/codeblock";
import CodeMirror from "@/components/oj/common/CodeMirror.vue";
import { EDITOR_SETTINGS_EVENT, getEditorSettings } from '@/common/editorSettings';
import Pagination from "@/components/oj/common/Pagination";
import ProblemHorizontalMenu from "@/components/oj/common/ProblemHorizontalMenu";
import Markdown from "@/components/oj/common/Markdown";

function isPendingAiStatus(status) {
  const normalized = String(status || '').trim().toUpperCase()
  return normalized === 'RUNNING' || normalized.indexOf('PENDING') === 0
}

function hasPendingAiStatus(value, seen) {
  if (!value || typeof value !== 'object') return false
  const visited = seen || []
  if (visited.indexOf(value) >= 0) return false
  visited.push(value)
  if (Array.isArray(value)) return value.some(item => hasPendingAiStatus(item, visited))
  return Object.keys(value).some((key) => {
    const entry = value[key]
    if (/status|state/i.test(key) && isPendingAiStatus(entry)) return true
    return entry && typeof entry === 'object' && hasPendingAiStatus(entry, visited)
  })
}

// 只显示这些状态的图形占用
const filtedStatus = ["wa", "ce", "ac", "pa", "tle", "mle", "re", "pe"];

export default {
  name: "ProblemDetails",
  components: {
    CodeMirror,
    MonacoEditor: () => import(/* webpackChunkName: "monaco-editor-wrapper" */ '@/components/oj/common/MonacoEditor.vue'),
    Pagination,
    ProblemHorizontalMenu,
    Markdown
  },
  data() {
    return {
      statusVisible: false,
      captchaRequired: false,
      graphVisible: false,
      submissionExists: false,
      captchaCode: "",
      captchaSrc: "",
      contestID: 0,
      groupID: null,
      problemID: "",
      problemDataLoaded: false,
      wikiTutorials: [],
      trainingID: null,
      submitting: false,
      code: "",
      language: "",
      isRemote: false,
      theme: "solarized",
      fontSize: "14px",
      fontLigatures: true,
      tabSize: 4,
      height: 550,
      submissionId: "",
      submitted: false,
      submitDisabled: false,
      submitPwdVisible: false,
      submitPwd: "",
      result: {
        status: 9,
      },
      problemData: {
        problem: {
          difficulty: 0,
        },
        problemCount: {},
        tags: [],
        languages: [],
        codeTemplate: {},
      },
      pie: pie,
      largePie: largePie,
      // echarts 无法获取隐藏dom的大小，需手动指定
      largePieInitOpts: {
        width: "380",
        height: "380",
      },
      JUDGE_STATUS_RESERVE: {},
      JUDGE_STATUS: {},
      PROBLEM_LEVEL: {},
      RULE_TYPE: {},
      toResetWatch: false,
      toWatchProblem: false,
      activeName: "problemDetail",
      loadingTable: false,
      mySubmission_total: 0,
      mySubmission_limit: 10,
      mySubmission_currentPage: 1,
      mySubmissions: [],
      loading: false,
      bodyClass: "",
      userExtraFile: null,
      fileContent: "",
      fileName: "",
      openTestCaseDrawer: false,
      openFocusMode: false,
      showProblemHorizontalMenu: false,
      editorSettings: getEditorSettings(getSelectedOj()),
      monacoEditorAdapter: null,
      problemToolsConfig: getProblemToolsConfig(getSelectedOj()),
      defaultShowTags: getPageRepairConfig(getSelectedOj()).defaultShowTags,
      cfSessionInput: '',
      cfSessionFeatureEnabled: isOjSpecialFeatureEnabled(getSelectedOj(), 'cfSession'),
      problemFavoriteFeatureEnabled: isOjSpecialFeatureEnabled(getSelectedOj(), 'problemFavorite'),
      favoriteLoading: false,
      cfSessionConfigured: !!(this.$store.getters.userInfo && this.$store.getters.userInfo.cfSession),
      cfSessionSaving: false,
      cfSessionDeleting: false,
      aiGuideData: null,
      aiGuideStatusLoading: false,
      aiGuideUnlocking: false,
      aiGuidePseudocodeUnlocking: false,
      aiGuideError: '',
      aiGuideStepIndex: 0,
      aiGuideThoughtVisible: false,
      aiGuidePollingTimer: null,
      aiGuideRequestInFlight: false,
      aiGuideRequestVersion: 0,
      debugFeatureEnabled: isOjSpecialFeatureEnabled(getSelectedOj(), 'aiDebug'),
      debugStatus: null,
      debugDiagnosis: null,
      debugDeepDiagnosis: null,
      debugDiagnosisStatus: '',
      debugDeepStatus: '',
      debugError: '',
      debugFeedbackText: '',
      debugStatusLoading: false,
      debugSessionCreating: false,
      debugDiagnosisLoading: false,
      debugDeepLoading: false,
      debugFeedbackSending: false,
      debugPollingTimer: null,
      debugRequestInFlight: false,
      cphImporting: false,
    };
  },
  created() {
    this.initProblemCodeAndSetting();
    this.JUDGE_STATUS_RESERVE = Object.assign({}, JUDGE_STATUS_RESERVE);
    this.JUDGE_STATUS = Object.assign({}, JUDGE_STATUS);
    this.PROBLEM_LEVEL = utils.getProblemLevels();
    this.RULE_TYPE = Object.assign({}, RULE_TYPE);
    let isFocusModePage = utils.isFocusModePage(this.$route.name);
    if (
      this.$route.name === "ProblemDetails" || isFocusModePage
    ) {
      this.bodyClass = "problem-body";
    }
    if(isFocusModePage && (this.$route.params.contestID || this.$route.params.trainingID)){
      this.contestID = this.$route.params.contestID;
      this.trainingID = this.$route.params.trainingID;
      this.showProblemHorizontalMenu = true;
    }
    window.addEventListener(EDITOR_SETTINGS_EVENT, this.refreshEditorSettings);
    window.addEventListener(PROBLEM_TOOLS_SETTINGS_EVENT, this.refreshProblemToolsConfig);
    window.addEventListener(PAGE_REPAIR_SETTINGS_EVENT, this.refreshPageRepairConfig);
    window.addEventListener(OJ_SPECIAL_FEATURES_SETTINGS_EVENT, this.refreshCfSessionFeature);
  },

  mounted() {
    this.init();
    this.dragControllerDiv();
    this.resizeWatchHeight();
    window.onresize = () => {
      this.resizeWatchHeight();
    };
  },
  methods: {
    ...mapActions(["changeDomTitle"]),
    getWikiArticleHref,
    loadWikiTutorials(problem) {
      this.wikiTutorials = []
      if (!isOiwikiEnabled() || !isWikiAuthenticated() || !problem) return
      const ids = [problem.id, problem.problemId, problem.pid, this.problemID].filter(value => value !== undefined && value !== null).map(String)
      if (!ids.length) return
      getWikiArticles().then(articles => {
        if (!isOiwikiEnabled() || !isWikiAuthenticated() || !articles) return
        this.wikiTutorials = articles.filter(article => article.problems.some(item => {
          const problemId = typeof item === 'string' ? item : (item.pid || item.problemId || item.id)
          return problemId != null && ids.includes(String(problemId))
        }))
      }).catch(() => { this.wikiTutorials = [] })
    },
    refreshEditorSettings() {
      const previous = this.editorSettings.submissionEditor
      this.editorSettings = getEditorSettings(getSelectedOj())
      if (previous !== this.editorSettings.submissionEditor) this.monacoEditorAdapter = null
    },
    onProblemMonacoReady() {
      const editorComponent = this.$refs.problemMonacoEditor
      this.monacoEditorAdapter = editorComponent && editorComponent.editorAdapter
    },
    initProblemCodeAndSetting() {
      this.code = "";
      // 获取缓存中的该题的做题代码，代码语言，代码风格
      let problemCodeAndSetting = storage.get(
        buildProblemCodeAndSettingKey(
          this.$route.params.problemID,
          this.$route.params.contestID
        )
      );
      if (problemCodeAndSetting) {
        this.language = problemCodeAndSetting.language;
        this.code = problemCodeAndSetting.code;
        this.theme = problemCodeAndSetting.theme;
        this.fontSize = problemCodeAndSetting.fontSize;
        this.fontLigatures = problemCodeAndSetting.fontLigatures !== false;
        this.tabSize = problemCodeAndSetting.tabSize;
      } else {
        let individualLanguageAndSetting = storage.get(
          buildIndividualLanguageAndSettingKey()
        );
        if (individualLanguageAndSetting) {
          this.language = individualLanguageAndSetting.language;
          this.theme = individualLanguageAndSetting.theme;
          this.fontSize = individualLanguageAndSetting.fontSize;
          this.fontLigatures = individualLanguageAndSetting.fontLigatures !== false;
          this.tabSize = individualLanguageAndSetting.tabSize;
        }
      }
    },
    handleClickTab({ name }) {
      if (name == "mySubmission" && this.isAuthenticated) {
        this.getMySubmission();
      }
      if (name === 'aiGuide') this.fetchAiGuideStatus(true);
      if (name === 'aiDebug') this.fetchDebugStatus(true);
    },
    getAiGuidePid() {
      const problem = this.problemData && this.problemData.problem;
      return problem && problem.id !== undefined && problem.id !== null && problem.id !== ''
        ? problem.id
        : this.problemID;
    },
    extractAiGuideData(response) {
      const body = response && response.data;
      return body && body.data && typeof body.data === 'object' ? body.data : body;
    },
    applyAiGuideData(data) {
      if (!data || typeof data !== 'object') {
        this.aiGuideError = this.$t('m.AiGuide_LoadFailed');
        return;
      }
      const guideWasAlreadyAvailable = this.aiGuideData &&
        this.aiGuideData.status === 'COMPLETED' && this.aiGuideData.unlocked;
      this.aiGuideData = data;
      this.aiGuideError = '';
      if (data.status === 'COMPLETED' && data.unlocked && !guideWasAlreadyAvailable) {
        this.aiGuideStepIndex = 0;
        this.aiGuideThoughtVisible = false;
      }
      if (hasPendingAiStatus(data)) {
        if (!this.aiGuidePollingTimer) {
          this.aiGuidePollingTimer = setInterval(() => {
            this.fetchAiGuideStatus(false);
          }, 3000);
        }
      } else {
        this.clearAiGuidePolling();
      }
    },
    async fetchAiGuideStatus(showLoading) {
      const pid = this.getAiGuidePid();
      if (!pid || this.aiGuideRequestInFlight) return;
      const requestVersion = ++this.aiGuideRequestVersion;
      this.aiGuideRequestInFlight = true;
      if (showLoading) this.aiGuideStatusLoading = true;
      this.aiGuideError = '';
      try {
        const response = await api.getAiGuideStatus(pid);
        if (requestVersion !== this.aiGuideRequestVersion || String(pid) !== String(this.getAiGuidePid())) return;
        this.applyAiGuideData(this.extractAiGuideData(response));
      } catch (error) {
        if (requestVersion === this.aiGuideRequestVersion) this.aiGuideError = this.$t('m.AiGuide_LoadFailed');
      } finally {
        if (requestVersion === this.aiGuideRequestVersion) {
          this.aiGuideRequestInFlight = false;
          this.aiGuideStatusLoading = false;
        }
      }
    },
    async requestAiGuide() {
      const pid = this.getAiGuidePid();
      if (!pid || this.aiGuideRequestInFlight || !this.aiGuideData ||
        (this.aiGuideData.unlocked && this.aiGuideData.status !== 'NOT_STARTED') ||
        !(Number(this.aiGuideData.remaining) > 0)) return;
      const requestVersion = ++this.aiGuideRequestVersion;
      this.aiGuideRequestInFlight = true;
      this.aiGuideUnlocking = true;
      this.aiGuideError = '';
      let refreshStatusAfterUnlock = false;
      try {
        const response = await api.unlockAiGuide(pid);
        if (requestVersion !== this.aiGuideRequestVersion || String(pid) !== String(this.getAiGuidePid())) return;
        this.applyAiGuideData(this.extractAiGuideData(response));
        refreshStatusAfterUnlock = true;
      } catch (error) {
        if (requestVersion === this.aiGuideRequestVersion) this.aiGuideError = this.$t('m.AiGuide_RequestFailed');
      } finally {
        if (requestVersion === this.aiGuideRequestVersion) {
          this.aiGuideRequestInFlight = false;
          this.aiGuideUnlocking = false;
          this.aiGuideStatusLoading = false;
          if (refreshStatusAfterUnlock) this.$nextTick(() => this.fetchAiGuideStatus(false));
        }
      }
    },
    async requestAiGuidePseudocode() {
      const pid = this.getAiGuidePid();
      if (!pid || this.aiGuideRequestInFlight || !this.aiGuideData ||
        !this.aiGuideData.unlocked || this.aiGuideData.status !== 'COMPLETED' ||
        !this.aiGuideData.hasPseudocode || this.aiGuideData.pseudocodeUnlocked ||
        !(Number(this.aiGuideData.remaining) > 0)) return;
      const requestVersion = ++this.aiGuideRequestVersion;
      this.aiGuideRequestInFlight = true;
      this.aiGuidePseudocodeUnlocking = true;
      this.aiGuideError = '';
      let refreshStatusAfterUnlock = false;
      try {
        const response = await api.unlockAiGuidePseudocode(pid);
        if (requestVersion !== this.aiGuideRequestVersion || String(pid) !== String(this.getAiGuidePid())) return;
        this.applyAiGuideData(this.extractAiGuideData(response));
        refreshStatusAfterUnlock = true;
      } catch (error) {
        if (requestVersion === this.aiGuideRequestVersion) this.aiGuideError = this.$t('m.AiGuide_PseudocodeRequestFailed');
      } finally {
        if (requestVersion === this.aiGuideRequestVersion) {
          this.aiGuideRequestInFlight = false;
          this.aiGuidePseudocodeUnlocking = false;
          this.aiGuideStatusLoading = false;
          if (refreshStatusAfterUnlock) this.$nextTick(() => this.fetchAiGuideStatus(false));
        }
      }
    },
    debugList(value) {
      if (value === undefined || value === null || value === '') return [];
      return Array.isArray(value) ? value : [value];
    },
    formatDebugItem(item) {
      if (item === undefined || item === null) return '';
      if (typeof item !== 'object') return String(item);
      return item.text || item.content || item.description || item.detail || item.guidance || item.question || item.title || JSON.stringify(item);
    },
    extractDebugData(response) {
      const body = response && response.data;
      return body && body.data && typeof body.data === 'object' ? body.data : body;
    },
    getDebugPid() {
      const problem = this.problemData && this.problemData.problem;
      return problem && problem.id !== undefined && problem.id !== null && problem.id !== ''
        ? problem.id
        : this.problemID;
    },
    applyDebugStatus(data) {
      if (!data || typeof data !== 'object') return;
      this.debugStatus = data;
      const activeSessionId = data.activeSessionId || data.sessionId ||
        (data.session && (data.session.id || data.session.sessionId));
      if (data.hasActiveSession && activeSessionId) {
        this.$set(this.debugStatus, 'activeSessionId', activeSessionId);
        this.debugDiagnosisStatus = data.sessionStatus || this.debugDiagnosisStatus;
        if (!this.debugDiagnosis && data.diagnosis && typeof data.diagnosis === 'object') {
          this.debugDiagnosis = data.diagnosis;
          this.debugDiagnosisStatus = data.diagnosis.status || this.debugDiagnosisStatus;
        }
        if (isPendingAiStatus(this.debugDiagnosisStatus)) {
          this.fetchDebugDiagnosis(false);
        }
        this.debugDeepStatus = data.deepStatus || this.debugDeepStatus;
        if (data.deepDiagnosis && typeof data.deepDiagnosis === 'object') {
          this.debugDeepDiagnosis = data.deepDiagnosis;
          this.debugDeepStatus = data.deepDiagnosis.deepStatus || data.deepDiagnosis.status || this.debugDeepStatus;
        }
        if (isPendingAiStatus(this.debugDeepStatus)) {
          this.fetchDebugDeepDiagnosis(false);
        }
      } else {
        this.debugDiagnosis = null;
        this.debugDeepDiagnosis = null;
        this.debugDiagnosisStatus = '';
        this.debugDeepStatus = '';
        this.debugFeedbackText = '';
      }
      this.updateDebugPolling();
    },
    async fetchDebugStatus(showLoading) {
      const pid = this.getDebugPid();
      if (!pid || !this.debugFeatureEnabled || this.debugRequestInFlight) return;
      this.debugRequestInFlight = true;
      if (showLoading) this.debugStatusLoading = true;
      this.debugError = '';
      try {
        const response = await api.getDebugProblemStatus(pid);
        if (String(pid) !== String(this.getDebugPid())) return;
        this.applyDebugStatus(this.extractDebugData(response));
      } catch (error) {
        this.debugError = this.$t('m.Debug_LoadFailed');
      } finally {
        this.debugRequestInFlight = false;
        this.debugStatusLoading = false;
        if (String(pid) !== String(this.getDebugPid()) && this.debugFeatureEnabled) {
          this.$nextTick(() => this.fetchDebugStatus(false));
        }
      }
    },
    async createDebugSession() {
      const pid = this.getDebugPid();
      if (!pid || !this.debugCanCreateSession || this.debugSessionCreating) return;
      this.debugSessionCreating = true;
      this.debugError = '';
      try {
        const response = await api.createDebugSession(pid);
        const data = this.extractDebugData(response) || {};
        const sessionId = data.sessionId || data.id || data.activeSessionId ||
          (data.session && (data.session.id || data.session.sessionId));
        if (sessionId) {
          this.$set(this.debugStatus || {}, 'activeSessionId', sessionId);
          if (!this.debugStatus) this.debugStatus = { hasActiveSession: true, activeSessionId: sessionId };
          else this.$set(this.debugStatus, 'hasActiveSession', true);
        }
        await this.fetchDebugStatus(false);
        if (this.debugSessionId) await this.fetchDebugDiagnosis(true);
      } catch (error) {
        this.debugError = this.$t('m.Debug_CreateFailed');
      } finally {
        this.debugSessionCreating = false;
      }
    },
    async fetchDebugDiagnosis(showLoading) {
      const sessionId = this.debugSessionId;
      if (!sessionId || this.debugDiagnosisLoading) return;
      this.debugDiagnosisLoading = !!showLoading;
      try {
        const response = await api.getDebugSessionDiagnosis(sessionId);
        const data = this.extractDebugData(response) || {};
        this.debugDiagnosisStatus = data.status || data.sessionStatus || '';
        this.debugDiagnosis = data.diagnosis && typeof data.diagnosis === 'object'
          ? data.diagnosis
          : (data.questions || data.hint || data.encouragement || data.next_step ? data : null);
        this.updateDebugPolling();
      } catch (error) {
        this.debugError = this.$t('m.Debug_LoadFailed');
      } finally {
        this.debugDiagnosisLoading = false;
      }
    },
    async fetchDebugDeepDiagnosis(showLoading) {
      const sessionId = this.debugSessionId;
      if (!sessionId || this.debugDeepLoading) return;
      this.debugDeepLoading = !!showLoading;
      try {
        const response = await api.getDebugSessionDeepDiagnosis(sessionId);
        const data = this.extractDebugData(response) || {};
        this.debugDeepStatus = data.deepStatus || data.status || '';
        this.debugDeepDiagnosis = data.deepDiagnosis && typeof data.deepDiagnosis === 'object'
          ? data.deepDiagnosis
          : (data.advice || data.checkpoints || data.common_mistakes || data.boundary_conditions || data.code_review_questions ? data : null);
        this.updateDebugPolling();
      } catch (error) {
        this.debugError = this.$t('m.Debug_LoadFailed');
      } finally {
        this.debugDeepLoading = false;
      }
    },
    async sendDebugFeedback() {
      const sessionId = this.debugSessionId;
      const userAnswer = this.debugFeedbackText.trim();
      if (!sessionId || !userAnswer || this.debugFeedbackSending) return;
      this.debugFeedbackSending = true;
      this.debugError = '';
      try {
        await api.sendDebugSessionFeedback(sessionId, userAnswer);
        this.debugFeedbackText = '';
        await this.fetchDebugDiagnosis(true);
      } catch (error) {
        this.debugError = this.$t('m.Debug_FeedbackFailed');
      } finally {
        this.debugFeedbackSending = false;
      }
    },
    updateDebugPolling() {
      const shouldPoll = this.debugGenerationPending || this.debugDeepGenerationPending || this.debugStatusPending;
      if (shouldPoll && !this.debugPollingTimer) {
        this.debugPollingTimer = setInterval(() => {
          if (this.debugGenerationPending) this.fetchDebugDiagnosis(false);
          if (this.debugDeepGenerationPending) this.fetchDebugDeepDiagnosis(false);
          this.fetchDebugStatus(false);
        }, 3000);
      } else if (!shouldPoll && this.debugPollingTimer) {
        clearInterval(this.debugPollingTimer);
        this.debugPollingTimer = null;
      }
    },
    clearDebugState() {
      if (this.debugPollingTimer) clearInterval(this.debugPollingTimer);
      this.debugPollingTimer = null;
      this.debugStatus = null;
      this.debugDiagnosis = null;
      this.debugDeepDiagnosis = null;
      this.debugDiagnosisStatus = '';
      this.debugDeepStatus = '';
      this.debugError = '';
      this.debugFeedbackText = '';
    },
    clearAiGuidePolling() {
      if (this.aiGuidePollingTimer) {
        clearInterval(this.aiGuidePollingTimer);
        this.aiGuidePollingTimer = null;
      }
    },
    resetAiGuideState() {
      this.aiGuideRequestVersion += 1;
      this.aiGuideRequestInFlight = false;
      this.aiGuideStatusLoading = false;
      this.aiGuideUnlocking = false;
      this.aiGuidePseudocodeUnlocking = false;
      this.aiGuideError = '';
      this.aiGuideData = null;
      this.aiGuideStepIndex = 0;
      this.aiGuideThoughtVisible = false;
      this.clearAiGuidePolling();
    },
    nextAiGuideStep() {
      if (this.aiGuideStepIndex < this.aiGuideTotalSteps - 1) {
        this.aiGuideStepIndex += 1;
        this.aiGuideThoughtVisible = false;
      }
    },
    previousAiGuideStep() {
      if (this.aiGuideStepIndex > 0) {
        this.aiGuideStepIndex -= 1;
        this.aiGuideThoughtVisible = false;
      }
    },
    restartAiGuide() {
      this.aiGuideStepIndex = 0;
      this.aiGuideThoughtVisible = false;
    },
    getMySubmission() {
      let params = {
        onlyMine: true,
        currentPage: this.mySubmission_currentPage,
        problemID: this.problemID,
        contestID: this.contestID,
        completeProblemID: true,
        gid: this.groupID,
        limit: this.mySubmission_limit,
      };
      if (this.contestID) {
        if (this.contestStatus == CONTEST_STATUS.SCHEDULED) {
          params.beforeContestSubmit = true;
        } else {
          params.beforeContestSubmit = false;
        }
        params.containsEnd = true;
      }
      let func = this.contestID
        ? "getContestSubmissionList"
        : "getSubmissionList";
      this.loadingTable = true;
      api[func](this.mySubmission_limit, utils.filterEmptyValue(params))
        .then(
          (res) => {
            let data = res.data.data;
            this.mySubmissions = data.records;
            this.mySubmission_total = data.total;
            this.loadingTable = false;
          },
          (err) => {
            this.loadingTable = false;
          }
        )
        .catch(() => {
          this.loadingTable = false;
        });
    },
    getStatusColor(status) {
      return "el-tag el-tag--medium status-" + JUDGE_STATUS[status].color;
    },
    submissionTimeFormat(time) {
      return utils.submissionTimeFormat(time);
    },

    submissionMemoryFormat(memory) {
      return utils.submissionMemoryFormat(memory);
    },

    showSubmitDetail(row) {
      if (row.cid != 0) {
        // 比赛提交详情
        this.$router.push({
          name: "ContestSubmissionDetails",
          params: {
            contestID: this.$route.params.contestID,
            problemID: row.displayId,
            submitID: row.submitId,
          },
        });
      } else if (this.groupID) {
        this.$router.push({
          name: "GroupSubmissionDetails",
          params: {
            submitID: row.submitId,
          },
        });
      } else {
        this.$router.push({
          name: "SubmissionDetails",
          params: { submitID: row.submitId },
        });
      }
    },

    dragControllerDiv() {
      var resize = document.getElementById(
        "js-center" + "-" + this.$route.name
      );
      var left = document.getElementById(
        "problem-left" + "-" + this.$route.name
      );
      var right = document.getElementById(
        "problem-right" + "-" + this.$route.name
      );
      var box = document.getElementById(
        "problem-box" + "-" + this.$route.name
      );
      const _this = this;
      // 鼠标按下事件
      resize.onmousedown = function (e) {
        //颜色改变提醒
        resize.style.background = "#818181";
        var startX = e.clientX;
        // 鼠标拖动事件
        document.onmousemove = function (e) {
          resize.left = startX;
          var endX = e.clientX;
          var moveLen = resize.left + (endX - startX); // （endx-startx）=移动的距离。resize.left+移动的距离=左边区域最后的宽度
          var maxT = box.offsetWidth - resize.offsetWidth; // 容器宽度 - 左边区域的宽度 = 右边区域的宽度
          if (moveLen < 420) {
            moveLen = 0; // 左边区域的最小宽度为420px
            _this.toWatchProblem = true;
          } else {
            _this.toWatchProblem = false;
          }
          if (moveLen > maxT - 580) moveLen = maxT - 580; //右边区域最小宽度为580px
          let leftRadio = (moveLen / box.offsetWidth) *100;
          resize.style.left = leftRadio + "%"; 
          left.style.width = leftRadio + "%"; // 设置左侧区域的宽度
          right.style.width = (100 - leftRadio) + "%";
          if (leftRadio < 100) {
            _this.toResetWatch = false;
            right.style.display = "";
          }
        };
        // 鼠标松开事件
        document.onmouseup = function (evt) {
          //颜色恢复
          resize.style.background = "#d6d6d6";
          document.onmousemove = null;
          document.onmouseup = null;
          resize.releaseCapture && resize.releaseCapture(); //当你不在需要继续获得鼠标消息就要应该调用ReleaseCapture()释放掉
        };
        resize.setCapture && resize.setCapture(); //该函数在属于当前线程的指定窗口里设置鼠标捕获
        return false;
      };
    },
    onlyWatchProblem() {
      if (this.toWatchProblem) {
        this.resetWatch(true);
        this.toWatchProblem = false;
        return;
      }
      var resize = document.getElementById(
        "js-center" + "-" + this.$route.name
      );
      var left = document.getElementById(
        "problem-left" + "-" + this.$route.name
      );
      var right = document.getElementById(
        "problem-right" + "-" + this.$route.name
      );
      var box = document.getElementById(
        "problem-box" + "-" + this.$route.name
      );
      resize.style.left = box.clientWidth - 10 + "px";
      left.style.width = box.clientWidth - 10 + "px";
      right.style.width = "0px";
      right.style.display = "none";
      this.toResetWatch = true;
    },
    resetWatch(minLeft = false) {
      var resize = document.getElementById(
        "js-center" + "-" + this.$route.name
      );
      var left = document.getElementById(
        "problem-left" + "-" + this.$route.name
      );
      var right = document.getElementById(
        "problem-right" + "-" + this.$route.name
      );
      var box = document.getElementById(
        "problem-box" + "-" + this.$route.name
      );

      let leftWidth = 0;
      if (minLeft) {
        leftWidth = 431; // 恢复左边最小420px+滑块11px
      } else {
        leftWidth = box.clientWidth - 580; // 右边最小580px
      }
      let leftRadio = (leftWidth / box.offsetWidth) * 100;
      resize.style.left = leftRadio + "%";
      left.style.width = leftRadio + "%";
      right.style.width = (100 - leftRadio)  + "%";
      right.style.display = "";
      this.toResetWatch = false;
    },
    resizeWatchHeight() {
      try {
        let headerHeight = document.getElementById("header").offsetHeight;
        let headerWidth = document.getElementById("header").offsetWidth;
        let totalHeight = window.innerHeight;

        let left = document.getElementById(
            "problem-left" + "-" + this.$route.name
          );
        let right = document.getElementById(
            "problem-right" + "-" + this.$route.name
          );
        if(headerWidth >= 992){
          let box = document.getElementById(
            "problem-box" + "-" + this.$route.name
          );
          let tmp = (left.clientWidth / box.clientWidth) * 100;
          left.style.width = tmp + "%";
          right.style.width = (100 - tmp) + "%";
        }else{
          right.style.width = "100%";
        }

        let problemLeftHight = totalHeight - (headerHeight + 64);
        if(this.showProblemHorizontalMenu){
          let footerMenuHeight = document.getElementById("problem-footer").offsetHeight;
          problemLeftHight = problemLeftHight - footerMenuHeight;
        }
        let jsRHeaderHeight =
          document.getElementById("js-right-header").offsetHeight;
        let jsRBottomHeight =
          document.getElementById("js-right-bottom").offsetHeight;

        if (jsRBottomHeight < 48) {
          jsRBottomHeight = 48;
        }

        let problemRightHight = problemLeftHight - 95 - (jsRHeaderHeight - 36) - (jsRBottomHeight - 48);
        if (problemRightHight < 0) {
          problemRightHight = 0;
        }
        this.height = problemRightHight;
        if (problemLeftHight < 0) {
          problemLeftHight = 0;
        }
        if (this.activeName == "problemDetail") {
          if(headerWidth >= 992){
            document
            .getElementById("js-left" + "-" + this.$route.name)
            .setAttribute(
              "style",
              "height:" + problemLeftHight + "px !important"
            );
          }else{
            document
            .getElementById("js-left" + "-" + this.$route.name)
            .setAttribute(
              "style",
              "height: auto"
            );
          }
        } else if (this.activeName == "mySubmission") {
          document
            .getElementById("js-submission")
            .setAttribute(
              "style",
              "height:" + problemLeftHight + "px !important"
            );
        } else if (this.activeName == "extraFile") {
          document
            .getElementById("js-extraFile")
            .setAttribute(
              "style",
              "height:" + problemLeftHight + "px !important"
            );
        }
        document
          .getElementById("js-center" + "-" + this.$route.name)
          .setAttribute(
            "style",
            "top:" + problemLeftHight * 0.5 + "px !important; left:" 
            + left.style.width
          );
      } catch (e) {
      }
    },
    init() {
      if(this.$route.name === "ContestFullProblemDetails"){
        this.$store.dispatch('getContest');
      }
      this.openFocusMode = utils.isFocusModePage(this.$route.name);
      if (this.$route.params.contestID) {
        this.contestID = this.$route.params.contestID;
      }
      if (this.$route.params.groupID) {
        this.groupID = this.$route.params.groupID;
      }
      this.problemID = this.$route.params.problemID;
      if (this.$route.params.trainingID) {
        this.trainingID = this.$route.params.trainingID;
      }
      let func =
        this.$route.name === "ContestProblemDetails" ||
        this.$route.name === "ContestFullProblemDetails"
          ? "getContestProblem"
          : "getProblem";
      this.loading = true;
      this.problemDataLoaded = false;
      this.isRemote = false;
      api[func](this.problemID, this.contestID, this.groupID, true).then(
        (res) => {
          let result = res.data.data;
          this.changeDomTitle({ title: result.problem.title });
          result["myStatus"] = -10; // 设置默认值

          result.problem.examples = utils.stringToExamples(
            result.problem.examples
          );
          if (result.problem.userExtraFile) {
            this.userExtraFile = JSON.parse(result.problem.userExtraFile);
          }

          this.problemData = result;
          this.loadWikiTutorials(result.problem);
          this.clearDebugState();
          if (this.debugFeatureEnabled) this.fetchDebugStatus(false);
          const fetchedProblemId = result.problem && result.problem.id;
          this.problemDataLoaded = fetchedProblemId !== undefined &&
            fetchedProblemId !== null && String(fetchedProblemId).trim() !== '';

          this.loading = false;

          if (this.isAuthenticated) {
            let pidList = [result.problem.id];
            let isContestProblemList = this.contestID ? true : false;
            api
              .getUserProblemStatus(
                pidList,
                isContestProblemList,
                this.contestID,
                this.groupID,
                true
              )
              .then((res) => {
                let statusMap = res.data.data;
                if (statusMap[result.problem.id].status != -10) {
                  this.submissionExists = true;
                  this.problemData.myStatus =
                    statusMap[result.problem.id].status;
                } else {
                  this.submissionExists = false;
                }
              });
          }

          this.isRemote = result.problem.isRemote;
          this.changePie(result.problemCount);
          this.applyLanguageOverrideDefault();

          // 在beforeRouteEnter中修改了, 说明本地有code，无需加载template
          if (this.code !== "") {
            return;
          }
          if (
            !this.languageOverrideEnabledForCurrentProblem &&
            this.problemData.languages.length !== 0 &&
            (!this.language || this.problemData.languages.indexOf(this.language) === -1)
          ) {
            this.language = this.problemData.languages[0];
          }
          // try to load problem template
          let codeTemplate = this.problemData.codeTemplate;
          if (codeTemplate && codeTemplate[this.language]) {
            this.code = codeTemplate[this.language];
          }
          this.$nextTick((_) => {
            addCodeBtn();
          });
        },
        (err) => {
          this.submitDisabled = true;
          this.loading = false;
        }
      );
      
      if(this.activeName == "mySubmission"){
        this.getMySubmission();
      }
    },
    changePie(problemData) {
      let total = problemData.total;
      let acNum = problemData.ac;
      // 该状态结果数为0的不显示,同时一些无关参数也排除
      for (let k in problemData) {
        if (problemData[k] == 0 || filtedStatus.indexOf(k) === -1) {
          delete problemData[k];
        }
      }

      let data = [
        { name: "WA", value: total - acNum },
        { name: "AC", value: acNum },
      ];
      this.pie.series[0].data = data;
      // 只把大图的AC selected下，这里需要做一下deepcopy
      let data2 = JSON.parse(JSON.stringify(data));
      data2[1].selected = true;
      this.largePie.series[1].data = data2;

      // 根据结果设置legend,没有提交过的legend不显示
      let legend = Object.keys(problemData).map((ele) =>
        (ele + "").toUpperCase()
      );
      if (legend.length === 0) {
        legend.push("AC", "WA");
      }
      this.largePie.legend.data = legend;

      // 把ac的数据提取出来放在最后
      let acCount = problemData.ac;
      delete problemData.ac;

      let largePieData = [];
      Object.keys(problemData).forEach((ele) => {
        largePieData.push({
          name: (ele + "").toUpperCase(),
          value: problemData[ele],
        });
      });
      largePieData.push({ name: "AC", value: acCount });
      this.largePie.series[0].data = largePieData;
    },

    goProblemSubmission() {
      if (this.contestID) {
        this.$router.push({
          name: "ContestSubmissionList",
          params: { contestID: this.contestID },
          query: { problemID: this.problemID, completeProblemID: true },
        });
      } else if (this.groupID) {
        this.$router.push({
          name: "GroupSubmissionList",
          query: {
            problemID: this.problemID,
            completeProblemID: true,
            gid: this.groupID,
          },
        });
      } else {
        this.$router.push({
          name: "SubmissionList",
          query: {
            problemID: this.problemID,
            completeProblemID: true,
          },
        });
      }
    },
    goProblemDiscussion() {
      if (this.groupID) {
        this.$router.push({
          name: "GroupProblemDiscussion",
          params: { problemID: this.problemID, groupID: this.groupID },
        });
      } else {
        this.$router.push({
          name: "ProblemDiscussion",
          params: { problemID: this.problemID },
        });
      }
    },

    applyLanguageOverrideDefault() {
      if (!this.languageOverrideEnabledForCurrentProblem) return;

      const groups = this.isNonContestCodeforcesProblem ? CF_LANGUAGE_GROUPS : THEME_LANGUAGE_GROUPS;
      const defaultLanguage = this.isNonContestCodeforcesProblem
        ? DEFAULT_CF_LANGUAGE
        : DEFAULT_THEME_LANGUAGE;
      const catalog = groups.reduce((all, group) => all.concat(group.languages), []);
      if (catalog.includes(this.language)) return;
      this.language = defaultLanguage;
    },
    onChangeLang(newLang) {
      if (this.code == this.problemData.codeTemplate[this.language]) {
        //原语言模板未变化，只改变语言
        if (this.problemData.codeTemplate[newLang]) {
          this.code = this.problemData.codeTemplate[newLang];
        } else {
          this.code = "";
        }
      }
      this.language = newLang;
    },
    onChangeTheme(newTheme) {
      this.theme = newTheme;
    },
    onResetToTemplate() {
      this.$confirm(
        this.$i18n.t("m.Are_you_sure_you_want_to_reset_your_code"),
        "Tips",
        {
          cancelButtonText: this.$i18n.t("m.Cancel"),
          confirmButtonText: this.$i18n.t("m.OK"),
          type: "warning",
        }
      )
        .then(() => {
          let codeTemplate = this.problemData.codeTemplate;
          if (codeTemplate && codeTemplate[this.language]) {
            this.code = codeTemplate[this.language];
          } else {
            this.code = "";
          }
        })
        .catch(() => {});
    },
    getUserLastAccepetedCode() {
      if (this.problemData.myStatus != 0) {
        this.$notify.error({
          title: this.$i18n.t("m.Error"),
          message: this.$i18n.t(
            "m.You_havenot_passed_the_problem_so_you_cannot_get_the_code_passed_recently"
          ),
          duration: 4000,
          offset: 50,
        });
        return;
      }
      this.$confirm(
        this.$i18n.t(
          "m.Are_you_sure_you_want_to_get_your_recent_accepted_code"
        ),
        "Tips",
        {
          cancelButtonText: this.$i18n.t("m.Cancel"),
          confirmButtonText: this.$i18n.t("m.OK"),
          type: "warning",
        }
      )
        .then(() => {
          api
            .getUserLastAccepetedCode(
              this.problemData.problem.id,
              this.contestID
            )
            .then((res) => {
              this.code = res.data.data.code;
              let lang = res.data.data.language;
              if (lang && (
                this.allowUnavailableLanguagesForCurrentProblem ||
                this.problemData.languages.includes(lang)
              )) {
                this.language = lang;
              }
            });
        })
        .catch(() => {});
    },
    checkSubmissionStatus() {
      // 使用setTimeout避免一些问题
      if (this.refreshStatus) {
        // 如果之前的提交状态检查还没有停止,则停止,否则将会失去timeout的引用造成无限请求
        clearTimeout(this.refreshStatus);
      }
      const checkStatus = () => {
        let submitId = this.submissionId;
        api.getSubmission(submitId).then(
          (res) => {
            this.result.status = res.data.data.submission.status;
            if (Object.keys(res.data.data.submission).length !== 0) {
              // status不为判题和排队中才表示此次判题结束
              if (
                res.data.data.submission.status !=
                  JUDGE_STATUS_RESERVE["Pending"] &&
                res.data.data.submission.status !=
                  JUDGE_STATUS_RESERVE["Compiling"] &&
                res.data.data.submission.status !=
                  JUDGE_STATUS_RESERVE["Judging"]
              ) {
                this.submitting = false;
                this.submitted = false;
                clearTimeout(this.refreshStatus);
                this.init();
                if(this.showProblemHorizontalMenu){
                  this.$refs.problemHorizontalMenu.getFullScreenProblemList();
                }
              } else {
                this.refreshStatus = setTimeout(checkStatus, 2000);
              }
            } else {
              this.refreshStatus = setTimeout(checkStatus, 2000);
            }
          },
          (res) => {
            this.submitting = false;
            clearTimeout(this.refreshStatus);
          }
        );
      };
      // 设置每2秒检查一下该题的提交结果
      this.refreshStatus = setTimeout(checkStatus, 2000);
    },

    checkContestPassword() {
      // 密码为空，需要重新输入
      if (!this.submitPwd) {
        myMessage.warning(this.$i18n.t("m.Enter_the_contest_password"));
        return;
      }
      api.registerContest(this.contestID + "", this.submitPwd).then(
        (res) => {
          this.$store.commit("contestSubmitAccess", { submitAccess: true });
          this.submitPwdVisible = false;
          this.submitCode();
        },
        (res) => {}
      );
    },

    submitCode() {
      if (this.code.trim() === "") {
        myMessage.error(this.$i18n.t("m.Code_can_not_be_empty"));
        return;
      }

      if (this.code.length > 65535) {
        myMessage.error(this.$i18n.t("m.Code_Length_can_not_exceed_65535"));
        return;
      }

      // 比赛题目需要检查是否有权限提交
      if (!this.canSubmit && this.$route.params.contestID) {
        this.submitPwdVisible = true;
        return;
      }

      this.submissionId = "";
      this.result = { status: 9 };
      this.submitting = true;
      let data = {
        pid: this.problemID, // 如果是比赛题目就为display_id
        language: this.language,
        code: this.code,
        cid: this.contestID,
        tid: this.trainingID,
        gid: this.groupID,
        isRemote: this.isRemote,
      };
      if (this.captchaRequired) {
        data.captcha = this.captchaCode;
      }
      const submitFunc = (data, detailsVisible) => {
        const notificationOrigin = getSelectedOj();
        const notificationSettings = getNotificationSettings(notificationOrigin);
        const shouldQueueResult = notificationSettings.judgeResult || (
          notificationSettings.growthNotification &&
          isOjSpecialFeatureEnabled(notificationOrigin, 'badgeDisplay')
        );
        const pendingJudgeNotificationId = shouldQueueResult
          ? createPendingJudgeNotification(notificationOrigin, this.problemID)
          : null;
        this.statusVisible = true;
        api.submitCode(data).then(
          (res) => {
            this.submissionId = res.data.data && res.data.data.submitId;
            if (pendingJudgeNotificationId && this.submissionId) {
              bindPendingJudgeNotification(notificationOrigin, pendingJudgeNotificationId, this.submissionId);
            } else if (pendingJudgeNotificationId) {
              removePendingJudgeNotification(notificationOrigin, pendingJudgeNotificationId);
            }
            // 定时检查状态
            this.submitting = false;
            this.submissionExists = true;
            if (!detailsVisible) {
              this.$Modal.success({
                title: "Success",
                content: this.$i18n.t("m.Submit_code_successfully"),
              });
              return;
            } else {
              myMessage.success(this.$i18n.t("m.Submit_code_successfully"));
            }
            // 更新store的可提交权限
            if (!this.canSubmit) {
              this.$store.commit("contestIntoAccess", { access: true });
            }
            this.submitted = true;
            this.checkSubmissionStatus();
          },
          (res) => {
            if (pendingJudgeNotificationId) {
              removePendingJudgeNotification(notificationOrigin, pendingJudgeNotificationId);
            }
            // this.getCaptchaSrc();
            // if (res.data.data.startsWith('Captcha is required')) {
            //   this.captchaRequired = true;
            // }
            this.submitting = false;
            this.statusVisible = false;
          }
        );
      };

      if (
        this.contestRuleType === RULE_TYPE.OI &&
        !this.ContestRealTimePermission
      ) {
        if (this.submissionExists) {
          this.$confirm(
            this.$i18n.t(
              "m.You_have_submission_in_this_problem_sure_to_cover_it"
            ),
            "Warning",
            {
              confirmButtonText: this.$i18n.t("m.OK"),
              cancelButtonText: this.$i18n.t("m.Cancel"),
              type: "warning",
            }
          )
            .then(() => {
              // 暂时解决对话框与后面提示对话框冲突的问题(否则一闪而过）
              setTimeout(() => {
                submitFunc(data, false);
              }, 1000);
            })
            .catch(() => {
              this.submitting = false;
            });
        } else {
          submitFunc(data, false);
        }
      } else {
        submitFunc(data, true);
      }
    },

    reSubmit(submitId) {
      this.result = { status: 9 };
      this.submitting = true;
      api.reSubmitRemoteJudge(submitId).then(
        (res) => {
          myMessage.success(this.$i18n.t("m.Resubmitted_Successfully"));
          this.submitted = true;
          this.checkSubmissionStatus();
        },
        (err) => {
          this.submitting = false;
          this.statusVisible = false;
        }
      );
    },

    showExtraFileContent(name, content) {
      this.fileName = name;
      this.fileContent = content;
      this.$nextTick((_) => {
        addCodeBtn();
      });
    },
    downloadExtraFile() {
      utils.downloadFileByText(this.fileName, this.fileContent);
    },

    getLevelColor(difficulty) {
      return utils.getLevelColor(difficulty);
    },
    getLevelName(difficulty) {
      return utils.getLevelName(difficulty);
    },
    goUserHome(username) {
      this.$router.push({
        path: "/user-home",
        query: { username },
      });
    },
    calcOIRankScore(score, difficulty) {
      return Math.round(0.1 * score + 2 * difficulty);
    },

    onCopy(event) {
      myMessage.success(this.$i18n.t("m.Copied_successfully"));
    },
    onCopyError(e) {
      myMessage.success(this.$i18n.t("m.Copied_failed"));
    },
    openTestJudgeDrawer() {
      this.openTestCaseDrawer = !this.openTestCaseDrawer;
    },
    switchFocusMode(isOpen) {
      this.openFocusMode = isOpen;
      this.$router.push({
        name: utils.getSwitchFoceusModeRouteName(this.$route.name),
        params: {
          trainingID: this.trainingID,
          contestID: this.contestID,
          problemID: this.problemID,
          groupID: this.groupID,
        },
      });
    },
    beforeLeaveDo(cid){
      clearInterval(this.refreshStatus);
      storage.set(
        buildProblemCodeAndSettingKey(this.problemID, cid),
        {
          code: this.code,
          language: this.language,
          theme: this.theme,
          fontSize: this.fontSize,
          fontLigatures: this.fontLigatures,
          tabSize: this.tabSize,
        }
      );

      storage.set(buildIndividualLanguageAndSettingKey(), {
        language: this.language,
        theme: this.theme,
        fontSize: this.fontSize,
        fontLigatures: this.fontLigatures,
        tabSize: this.tabSize,
      });
    },
    refreshProblemToolsConfig() {
      this.problemToolsConfig = getProblemToolsConfig(getSelectedOj());
      this.applyLanguageOverrideDefault();
      if (
        !this.languageOverrideEnabledForCurrentProblem &&
        this.problemData.languages.length &&
        !this.problemData.languages.includes(this.language)
      ) {
        this.language = this.problemData.languages[0];
      }
    },
    refreshPageRepairConfig() {
      this.defaultShowTags = getPageRepairConfig(getSelectedOj()).defaultShowTags;
    },
    refreshCfSessionFeature() {
      this.cfSessionFeatureEnabled = isOjSpecialFeatureEnabled(getSelectedOj(), 'cfSession');
      this.problemFavoriteFeatureEnabled = isOjSpecialFeatureEnabled(getSelectedOj(), 'problemFavorite');
      this.debugFeatureEnabled = isOjSpecialFeatureEnabled(getSelectedOj(), 'aiDebug');
      if (!this.cfSessionFeatureEnabled && this.activeName === 'cfSession') this.activeName = 'problemDetail';
      if (!this.debugFeatureEnabled) {
        this.clearDebugState();
        if (this.activeName === 'aiDebug') this.activeName = 'problemDetail';
      } else if (this.hasProblemData) {
        this.fetchDebugStatus(false);
      }
    },
    async toggleProblemFavorite() {
      if (this.favoriteLoading || !this.problemData.problem || !this.problemData.problem.id) return;
      this.favoriteLoading = true;
      try {
        const problemId = this.problemData.problem.id;
        if (this.problemData.favorited) {
          await api.removeProblemFavorite(problemId);
          this.$set(this.problemData, 'favorited', false);
          myMessage.success(this.$i18n.t('m.Favorite_Removed'));
        } else {
          await api.addProblemFavorite(problemId);
          this.$set(this.problemData, 'favorited', true);
          myMessage.success(this.$i18n.t('m.Favorite_Added'));
        }
      } catch (error) {
        myMessage.error(this.$i18n.t('m.Update_Failed'));
      } finally {
        this.favoriteLoading = false;
      }
    },
    setCfSessionConfigured(configured) {
      this.cfSessionConfigured = configured;
    },
    async saveCfSession() {
      const cfSession = this.cfSessionInput.trim();
      if (!cfSession || this.cfSessionSaving || this.cfSessionDeleting) return;
      this.cfSessionSaving = true;
      try {
        const response = await api.updateCfSession(cfSession);
        const result = response && response.data;
        const userData = result && result.data;
        if (Number(result && result.status) === 200 && userData && userData.cfSession) {
          this.setCfSessionConfigured(true);
          this.cfSessionInput = '';
          myMessage.success(this.$t('m.CfSession_SaveSuccess'));
        } else {
          myMessage.error(this.$t('m.CfSession_SaveFailed'));
        }
      } catch (error) {
        myMessage.error(this.$t('m.CfSession_SaveFailed'));
      } finally {
        this.cfSessionSaving = false;
      }
    },
    async deleteCfSession() {
      if (this.cfSessionDeleting || this.cfSessionSaving) return;
      try {
        await this.$confirm(this.$t('m.CfSession_DeleteConfirm'), this.$t('m.CfSession_Title'), {
          confirmButtonText: this.$t('m.CfSession_Delete'),
          cancelButtonText: this.$t('m.Cancel'),
          type: 'warning'
        });
      } catch (error) {
        return;
      }
      this.cfSessionDeleting = true;
      try {
        const response = await api.deleteCfSession();
        const result = response && response.data;
        const userData = result && result.data;
        const hasSessionField = userData && Object.prototype.hasOwnProperty.call(userData, 'cfSession');
        if (Number(result && result.status) === 200 && hasSessionField && !userData.cfSession) {
          this.setCfSessionConfigured(false);
          this.cfSessionInput = '';
          myMessage.success(this.$t('m.CfSession_DeleteSuccess'));
        } else {
          myMessage.error(this.$t('m.CfSession_DeleteFailed'));
        }
      } catch (error) {
        myMessage.error(this.$t('m.CfSession_DeleteFailed'));
      } finally {
        this.cfSessionDeleting = false;
      }
    },
    async importToCPH() {
      if (this.cphImporting) return;
      const problem = this.problemData && this.problemData.problem;
      const payload = buildCphProblemPayload(
        problem,
        this.problemID,
        window.location.href,
        this.problemToolsConfig.realCPHurl
      );
      if (!payload) {
        myMessage.warning(this.$t('m.ProblemTools_NoExamples'));
        return;
      }

      this.cphImporting = true;
      const cphPort = this.problemToolsConfig.cphPort || 27121;
      const cphApiUrl = `http://localhost:${cphPort}/`;
      try {
        const response = await cphHttp.post(cphApiUrl, payload, {
          headers: { 'Content-Type': 'application/json' }
        });
        if (response.status === 200) {
          myMessage.success(this.$t('m.ProblemTools_Imported'));
        } else {
          myMessage.error(this.$t('m.ProblemTools_ImportFailedStatus', { status: response.status }));
        }
      } catch (error) {
        const status = error && error.response && error.response.status;
        if (status) {
          myMessage.error(this.$t('m.ProblemTools_ImportFailedStatus', { status }));
        } else {
          myMessage.error(this.$t('m.ProblemTools_CphConnectionFailed', { port: cphPort }));
        }
      } finally {
        this.cphImporting = false;
      }
    }
  },
  computed: {
    ...mapGetters([
      "problemSubmitDisabled",
      "contestRuleType",
      "ContestRealTimePermission",
      "contestStatus",
      "isAuthenticated",
      "canSubmit",
      "websiteConfig",
      "userInfo"
    ]),
    cphTests() {
      const problem = this.problemData && this.problemData.problem
      return normalizeCphTests(problem && problem.examples)
    },
    aiGuideGenerationPending() {
      return isPendingAiStatus(this.aiGuideData && this.aiGuideData.status);
    },
    aiGuideAnyPending() {
      return hasPendingAiStatus(this.aiGuideData);
    },
    aiDebugPaneVisible() {
      return this.debugFeatureEnabled && this.problemDataLoaded &&
        Number(this.debugStatus && this.debugStatus.failureCount) > 2;
    },
    debugStatusPending() {
      return hasPendingAiStatus(this.debugStatus);
    },
    debugSessionId() {
      const status = this.debugStatus || {};
      return status.activeSessionId || status.sessionId ||
        (status.session && (status.session.id || status.session.sessionId)) || '';
    },
    debugQuotaRemaining() {
      const status = this.debugStatus || {};
      const quota = status.quota || {};
      return status.quotaRemaining !== undefined ? status.quotaRemaining :
        (status.remaining !== undefined ? status.remaining :
          (status.dailyRemaining !== undefined ? status.dailyRemaining : quota.remaining));
    },
    debugQuotaTotal() {
      const status = this.debugStatus || {};
      const quota = status.quota || {};
      return status.dailyLimit !== undefined ? status.dailyLimit :
        (status.quotaTotal !== undefined ? status.quotaTotal : (quota.total !== undefined ? quota.total : quota.limit));
    },
    debugCanCreateSession() {
      const status = this.debugStatus || {};
      const enabled = status.debugEnabled !== false && status.debugEnabledForProblem !== false &&
        status.debugAvailable !== false && status.enabled !== false && status.isEnabled !== false &&
        status.canDebug !== false && status.canCreateSession !== false &&
        !(status.quota && status.quota.enabled === false);
      return enabled && (this.debugQuotaRemaining === undefined || Number(this.debugQuotaRemaining) > 0);
    },
    debugGenerationPending() {
      return isPendingAiStatus(this.debugDiagnosisStatus);
    },
    debugDeepGenerationPending() {
      return isPendingAiStatus(this.debugDeepStatus);
    },
    contest() {
      return this.$store.state.contest.contest;
    },
    contestEnded() {
      return this.contestStatus === CONTEST_STATUS.ENDED;
    },
    submissionStatus() {
      return {
        text: JUDGE_STATUS[this.result.status]["name"],
        color: JUDGE_STATUS[this.result.status]["rgb"],
      };
    },
    submissionRoute() {
      if (this.contestID) {
        // 比赛提交详情
        this.$router.push({
          name: "ContestSubmissionDetails",
          params: {
            contestID: this.contestID,
            problemID: this.problemID,
            submitID: this.submissionId,
          },
        });
      } else if (this.groupID) {
        this.$router.push({
          name: "GroupSubmissionDetails",
          params: { submitID: this.submissionId, gid: this.groupID },
        });
      } else {
        this.$router.push({
          name: "SubmissionDetails",
          params: { submitID: this.submissionId },
        });
      }
    },
    isCFProblem() {
      if (
        this.problemID.indexOf("CF-") == 0 ||
        this.problemID.indexOf("GYM-") == 0
      ) {
        return true;
      } else {
        return false;
      }
    },
    isShowProblemDiscussion() {
      if (!this.contestID) {
        if (this.groupID) {
          if (this.websiteConfig.openGroupDiscussion) {
            return true;
          }
        } else {
          if (this.websiteConfig.openPublicDiscussion) {
            return true;
          }
        }
      }
      return false;
    },
    isMonacoSubmissionEditor() {
      return this.editorSettings.submissionEditor === 'monaco'
    },
    isCfSessionProblem() {
      return this.problemID.indexOf('CF-') === 0 && this.isRemote === true;
    },
    aiGuideSteps() {
      const steps = this.aiGuideData && this.aiGuideData.guide && this.aiGuideData.guide.steps;
      return Array.isArray(steps) ? steps : [];
    },
    currentAiGuideStep() {
      return this.aiGuideSteps[this.aiGuideStepIndex] || { title: '', question: '', thought: '' };
    },
    aiGuideTotalSteps() {
      return this.aiGuideSteps.length + (this.aiGuideData && this.aiGuideData.hasPseudocode ? 1 : 0);
    },
    currentAiGuideIsPseudocode() {
      return !!(this.aiGuideData && this.aiGuideData.hasPseudocode && this.aiGuideStepIndex >= this.aiGuideSteps.length);
    },
    hasProblemData() {
      const id = this.problemData && this.problemData.problem && this.problemData.problem.id;
      return this.problemDataLoaded && id !== undefined && id !== null && String(id).trim() !== '';
    },
    languageOverrideEnabledForCurrentProblem() {
      return (this.isThemeLanguageSelectProblem && this.problemToolsConfig.betterThemeLanguageSelect) ||
        (this.isNonContestCodeforcesProblem && this.problemToolsConfig.betterCfLanguageSelect);
    },
    allowUnavailableLanguagesForCurrentProblem() {
      return this.problemToolsConfig.allowUnavailableLanguages &&
        this.languageOverrideEnabledForCurrentProblem;
    },
    isThemeLanguageSelectProblem() {
      return this.hasProblemData && this.isRemote === false;
    },
    isNonContestCodeforcesProblem() {
      return this.hasProblemData &&
        this.isRemote === true &&
        this.problemID.indexOf('CF-') === 0 &&
        !this.contestID;
    },
    problemType() {
      if (this.contestID) {
        return "contest";
      } else if (this.groupID) {
        return "group";
      } else {
        return "public";
      }
    },
  },
  beforeDestroy() {
    this.clearAiGuidePolling();
    if (this.debugPollingTimer) clearInterval(this.debugPollingTimer);
    window.removeEventListener(EDITOR_SETTINGS_EVENT, this.refreshEditorSettings);
    window.removeEventListener(PROBLEM_TOOLS_SETTINGS_EVENT, this.refreshProblemToolsConfig);
    window.removeEventListener(PAGE_REPAIR_SETTINGS_EVENT, this.refreshPageRepairConfig);
    window.removeEventListener(OJ_SPECIAL_FEATURES_SETTINGS_EVENT, this.refreshCfSessionFeature);
  },
  beforeRouteLeave(to, from, next) {
    this.beforeLeaveDo(from.params.contestID)
    if(this.$route.name === "ContestFullProblemDetails"){
      this.$store.commit('clearContest');
    }
    next();
  },
  beforeRouteUpdate (to, from, next) {
    this.beforeLeaveDo(from.params.contestID)
    next();
  },
  watch: {
    $route() {
      this.resetAiGuideState();
      this.clearDebugState();
      this.activeName = 'problemDetail';
      this.initProblemCodeAndSetting();
      this.submitted = false;
      this.submitDisabled = false;
      this.submitting = false;
      this.statusVisible = false;
      this.init();
    },
    isAuthenticated(newVal) {
      if (newVal === true) {
        this.submitted = false;
        this.submitDisabled = false;
        this.submitting = false;
        this.statusVisible = false;
        this.init();
      } else {
        clearWikiInitialization();
        this.wikiTutorials = [];
        if (this.activeName === 'cfSession') this.activeName = 'problemDetail';
      }
    },
    userInfo(newVal) {
      this.cfSessionConfigured = !!(newVal && newVal.cfSession);
    },
    activeName() {
      this.resizeWatchHeight();
    },
  },
};
</script>
<style>
.katex .katex-mathml {
  display: none;
}
</style>

<style scoped>
.problem-menu {
  float: left;
}
a {
  color: #3091f2 !important ;
}
.problem-menu span {
  margin-left: 5px;
}
.el-link {
  font-size: 16px !important;
}
.author-name {
  font-size: 14px !important;
  color: #909399 !important;
}
.question-intr {
  margin-top: 30px;
  border-radius: 4px;
  border: 1px solid #ddd;
  border-left: 2px solid #3498db;
  background: #fafafa;
  padding: 10px;
  line-height: 1.8;
  margin-bottom: 10px;
  font-size: 14px;
}
.cph-import-button.my-mini-button {
  padding: 5px 10px;
  font-size: 12px;
}

.extra-file {
  margin: 10px;
  cursor: pointer;
}
.file-download {
  vertical-align: bottom;
  float: right;
  margin-right: 5px;
}

.submit-detail {
  height: 100%;
}

/deep/.el-tabs--border-card > .el-tabs__content {
  padding-top: 0px;
  padding-right: 0px;
  padding-bottom: 0px;
}

.js-left {
  padding-right: 15px;
}
@media screen and (min-width: 992px) {
  .problem-body {
    margin-left: -2% ;
    margin-right: -2%;
  }
  .js-left {
    height: 730px !important;
    overflow-y: auto;
  }
  #js-extraFile {
    overflow-y: auto;
  }
  #js-submission {
    overflow-y: auto;
  }
  .submit-detail {
    overflow-y: auto;
  }
  .js-right {
    height: 635px !important;
  }
  #js-right-bottom {
    height: 49px;
  }
  .problem-tag {
    display: inline;
  }
  .problem-menu {
    float: right;
  }
  .problem-menu span {
    margin-left: 10px;
  }
  .question-intr {
    margin-top: 6px;
  }
}

@media screen and (min-width: 992px) {
  .problem-box {
    width: 100%;
    height: 100%;
    overflow: hidden;
  }
  .problem-left {
    width: 50%; /*左侧初始化宽度*/
    height: 100%;
    overflow-y: auto;
    overflow-x: hidden;
    float: left;
  }
  .problem-resize {
    cursor: col-resize;
    position: absolute;
    top: 330px;
    left: 50%;
    background-color: #d6d6d6;
    border-radius: 5px;
    width: 10px;
    height: 50px;
    background-size: cover;
    background-position: center;
    font-size: 32px;
    color: white;
  }
  .problem-resize:hover .right-fold {
    display: block;
  }
  .problem-resize:hover .fold:before {
    content: "";
    position: absolute;
    display: block;
    width: 6px;
    height: 24px;
    left: -6px;
  }
  .right-fold {
    position: absolute;
    display: none;
    font-weight: bolder;
    margin-left: 15px;
    margin-top: -35px;
    cursor: pointer;
    z-index: 1000;
    text-align: center;
  }
  .left-fold {
    position: absolute;
    font-weight: bolder;
    margin-left: -40px;
    margin-top: 10px;
    cursor: pointer;
    z-index: 1000;
    text-align: center;
  }
  .fold:hover {
    color: #409eff;
    background: #fff;
  }

  /*拖拽区鼠标悬停样式*/
  .problem-resize:hover {
    color: #444444;
  }
  .problem-right {
    height: 100%;
    float: left;
    width: 50%;
  }
}

@media screen and (max-width: 992px) {
  .submit-detail {
    padding-top: 20px;
  }
  .submit-detail {
    height: 100%;
  }
}
/deep/ .el-card__header {
  border-bottom: 0px;
  padding-bottom: 0px;
}
/deep/ .el-card__body{
  padding-bottom: 5px !important;
}
#right-column {
  flex: none;
  width: 220px;
}

#problem-content {
  margin-top: -40px;
}
#problem-content .title {
  font-size: 16px;
  font-weight: 600;
  margin: 25px 0 8px 0;
  color: #3091f2;
}
#problem-content .section-title {
  display: flex;
  align-items: center;
  gap: 12px;
}
#problem-content .copy {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding-left: 8px;
  color: #409eff;
  cursor: pointer;
}
#problem-content .copy:hover {
  color: #66b1ff;
}

.hint-content {
  margin: 1em 0;
  font-size: 15px !important;
}

.md-content {
  margin: 1em;
  font-size: 15px;
}
.flex-container {
  display: flex;
  width: 100%;
  max-width: 100%;
  justify-content: space-around;
  align-items: flex-start;
  flex-flow: row nowrap;
}

.example {
  align-items: stretch;
}
.example-input,
.example-output {
  width: 50%;
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
}
.example pre {
  flex: 1 1 auto;
  align-self: stretch;
  border-style: solid;
  background: transparent;
  padding: 5px 10px;
  white-space: pre;
  margin-top: 10px;
  margin-bottom: 10px;
  background: #f1f1f1;
  border: 1px dashed #e9eaec;
  overflow: auto;
  font-size: 1.1em;
  margin-right: 7%;
}
#submit-code {
  height: auto;
}
#submit-code .status {
  float: left;
}
.submission-status:hover {
  cursor: pointer;
}
#submit-code .status span {
  margin-left: 10px;
}
.captcha-container {
  display: inline-block;
}
.captcha-container .captcha-code {
  width: auto;
  margin-top: -20px;
  margin-left: 20px;
}

.fl-right {
  float: right;
}
.cf-session-panel {
  max-width: 680px;
  padding: 8px 12px 20px;
}
.cf-session-description {
  margin: 8px 0 18px;
  line-height: 1.6;
}
.cf-session-form {
  margin-top: 18px;
}
.cf-session-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
/deep/.el-dialog__body {
  padding: 10px 10px !important;
}
#pieChart .echarts {
  height: 250px;
  width: 210px;
}
#pieChart #detail {
  position: absolute;
  right: 10px;
  top: 10px;
}
/deep/.echarts {
  width: 350px;
  height: 350px;
}
#pieChart-detail {
  /* margin-top: 20px; */
  height: 350px;
}
.tj-btn {
  margin-right: 15px;
  float: right;
  cursor: pointer;
}
.tj-btn.non-active {
  border: 1px solid #32ca99;
}
.tj-btn.non-active:hover {
  background-color: #d5f1eb;
}
.tj-btn.active {
  background-color: #67c23a;
  border-color: #67c23a;
  color: #fff;
}



/* Smart HOJ component-owned rules; scoped automatically by Vue Loader. */
.smart-hoj-scoped[data-smart-hoj-style="defaultLight"] .question-intr { background:rgba(255,255,255,0.69); border:0; border-radius:15px; }
.smart-hoj-scoped[data-smart-hoj-style="defaultLight"] .question-intr { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="defaultLight"] .question-intr::before { corner-shape:unset; border-radius:15px; }
.smart-hoj-scoped[data-smart-hoj-style="defaultLight"] pre { background:rgba(255,255,255,0.69); background:rgba(255,255,255,0.69) !important; border:0 !important; border-radius:10px; }
.smart-hoj-scoped[data-smart-hoj-style="defaultLight"] pre { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="defaultLight"] pre::before { corner-shape:unset; border-radius:10px; }
.smart-hoj-scoped[data-smart-hoj-style="defaultDark"] .question-intr { background:rgba(55,55,63,0.69); border:0; border-radius:15px; }
.smart-hoj-scoped[data-smart-hoj-style="defaultDark"] .question-intr { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="defaultDark"] .question-intr::before { corner-shape:unset; border-radius:15px; }
.smart-hoj-scoped[data-smart-hoj-style="defaultDark"] pre { background:rgba(55,55,63,0.69); background:rgba(55,55,63,0.69) !important; border:0 !important; border-radius:10px; }
.smart-hoj-scoped[data-smart-hoj-style="defaultDark"] pre { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="defaultDark"] pre::before { corner-shape:unset; border-radius:10px; }
.smart-hoj-scoped[data-smart-hoj-style="classicLight"] .question-intr { background:rgba(255,255,255,0.753); border:0; border-radius:10px; }
.smart-hoj-scoped[data-smart-hoj-style="classicLight"] .question-intr { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="classicLight"] .question-intr::before { corner-shape:unset; border-radius:10px; }
.smart-hoj-scoped[data-smart-hoj-style="classicLight"] pre { background:rgba(255,255,255,0.753); background:rgba(255,255,255,0.753) !important; border:0 !important; border-radius:10px; }
.smart-hoj-scoped[data-smart-hoj-style="classicLight"] pre { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="classicLight"] pre::before { corner-shape:unset; border-radius:10px; }
.smart-hoj-scoped[data-smart-hoj-style="classicDark"] .question-intr { background:rgba(55,55,63,0.753); border:0; border-radius:10px; }
.smart-hoj-scoped[data-smart-hoj-style="classicDark"] .question-intr { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="classicDark"] .question-intr::before { corner-shape:unset; border-radius:10px; }
.smart-hoj-scoped[data-smart-hoj-style="classicDark"] pre { background:rgba(55,55,63,0.753); background:rgba(55,55,63,0.753) !important; border:0 !important; border-radius:10px; }
.smart-hoj-scoped[data-smart-hoj-style="classicDark"] pre { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="classicDark"] pre::before { corner-shape:unset; border-radius:10px; }
.smart-hoj-scoped[data-smart-hoj-style="materialLight"] .question-intr { background:#fff; border:0; border-radius:6px; }
.smart-hoj-scoped[data-smart-hoj-style="materialLight"] .question-intr { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="materialLight"] .question-intr::before { corner-shape:unset; border-radius:6px; }
.smart-hoj-scoped[data-smart-hoj-style="materialLight"] pre { background:#fff; background:#fff !important; border:0 !important; border-radius:3px; }
.smart-hoj-scoped[data-smart-hoj-style="materialLight"] pre { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="materialLight"] pre::before { corner-shape:unset; border-radius:3px; }
.smart-hoj-scoped[data-smart-hoj-style="materialDark"] .question-intr { background:#37373f; border:0; border-radius:6px; }
.smart-hoj-scoped[data-smart-hoj-style="materialDark"] .question-intr { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="materialDark"] .question-intr::before { corner-shape:unset; border-radius:6px; }
.smart-hoj-scoped[data-smart-hoj-style="materialDark"] pre { background:#37373f; background:#37373f !important; border:0 !important; border-radius:3px; }
.smart-hoj-scoped[data-smart-hoj-style="materialDark"] pre { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="materialDark"] pre::before { corner-shape:unset; border-radius:3px; }
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismLight"] .question-intr { background:linear-gradient(180deg,#f7f7f7,#ddd); border:0; border-radius:15px; }
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismLight"] .question-intr { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismLight"] .question-intr::before { corner-shape:unset; border-radius:15px; }
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismLight"] pre { background:linear-gradient(0deg,#f7f7f7,#ddd); background:linear-gradient(0deg,#f7f7f7,#ddd) !important; border:0 !important; border-radius:6px; }
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismLight"] pre { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismLight"] pre::before { corner-shape:unset; border-radius:6px; }
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismDark"] .question-intr { background:linear-gradient(180deg,#333340,#17172f); border:0; border-radius:15px; }
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismDark"] .question-intr { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismDark"] .question-intr::before { corner-shape:unset; border-radius:15px; }
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismDark"] pre { background:linear-gradient(180deg,#333340,#17172f); background:linear-gradient(180deg,#333340,#17172f) !important; border:0 !important; border-radius:6px; }
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismDark"] pre { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismDark"] pre::before { corner-shape:unset; border-radius:6px; }
.smart-hoj-scoped[data-smart-hoj-style="defaultLight"] .question-intr { background:rgba(255,255,255,0.69); border:0; border-radius:15px; }
.smart-hoj-scoped[data-smart-hoj-style="defaultLight"] .question-intr { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="defaultLight"] .question-intr::before { corner-shape:unset; border-radius:15px; }
.smart-hoj-scoped[data-smart-hoj-style="defaultLight"] pre { background:rgba(255,255,255,0.69); background:rgba(255,255,255,0.69) !important; border:0 !important; border-radius:10px; }
.smart-hoj-scoped[data-smart-hoj-style="defaultLight"] pre { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="defaultLight"] pre::before { corner-shape:unset; border-radius:10px; }
.smart-hoj-scoped[data-smart-hoj-style="defaultDark"] .question-intr { background:rgba(55,55,63,0.69); border:0; border-radius:15px; }
.smart-hoj-scoped[data-smart-hoj-style="defaultDark"] .question-intr { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="defaultDark"] .question-intr::before { corner-shape:unset; border-radius:15px; }
.smart-hoj-scoped[data-smart-hoj-style="defaultDark"] pre { background:rgba(55,55,63,0.69); background:rgba(55,55,63,0.69) !important; border:0 !important; border-radius:10px; }
.smart-hoj-scoped[data-smart-hoj-style="defaultDark"] pre { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="defaultDark"] pre::before { corner-shape:unset; border-radius:10px; }
.smart-hoj-scoped[data-smart-hoj-style="classicLight"] .question-intr { background:rgba(255,255,255,0.753); border:0; border-radius:10px; }
.smart-hoj-scoped[data-smart-hoj-style="classicLight"] .question-intr { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="classicLight"] .question-intr::before { corner-shape:unset; border-radius:10px; }
.smart-hoj-scoped[data-smart-hoj-style="classicLight"] pre { background:rgba(255,255,255,0.753); background:rgba(255,255,255,0.753) !important; border:0 !important; border-radius:10px; }
.smart-hoj-scoped[data-smart-hoj-style="classicLight"] pre { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="classicLight"] pre::before { corner-shape:unset; border-radius:10px; }
.smart-hoj-scoped[data-smart-hoj-style="classicDark"] .question-intr { background:rgba(55,55,63,0.753); border:0; border-radius:10px; }
.smart-hoj-scoped[data-smart-hoj-style="classicDark"] .question-intr { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="classicDark"] .question-intr::before { corner-shape:unset; border-radius:10px; }
.smart-hoj-scoped[data-smart-hoj-style="classicDark"] pre { background:rgba(55,55,63,0.753); background:rgba(55,55,63,0.753) !important; border:0 !important; border-radius:10px; }
.smart-hoj-scoped[data-smart-hoj-style="classicDark"] pre { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="classicDark"] pre::before { corner-shape:unset; border-radius:10px; }
.smart-hoj-scoped[data-smart-hoj-style="materialLight"] .question-intr { background:#fff; border:0; border-radius:6px; }
.smart-hoj-scoped[data-smart-hoj-style="materialLight"] .question-intr { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="materialLight"] .question-intr::before { corner-shape:unset; border-radius:6px; }
.smart-hoj-scoped[data-smart-hoj-style="materialLight"] pre { background:#fff; background:#fff !important; border:0 !important; border-radius:3px; }
.smart-hoj-scoped[data-smart-hoj-style="materialLight"] pre { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="materialLight"] pre::before { corner-shape:unset; border-radius:3px; }
.smart-hoj-scoped[data-smart-hoj-style="materialDark"] .question-intr { background:#37373f; border:0; border-radius:6px; }
.smart-hoj-scoped[data-smart-hoj-style="materialDark"] .question-intr { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="materialDark"] .question-intr::before { corner-shape:unset; border-radius:6px; }
.smart-hoj-scoped[data-smart-hoj-style="materialDark"] pre { background:#37373f; background:#37373f !important; border:0 !important; border-radius:3px; }
.smart-hoj-scoped[data-smart-hoj-style="materialDark"] pre { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="materialDark"] pre::before { corner-shape:unset; border-radius:3px; }
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismLight"] .question-intr { background:linear-gradient(180deg,#f7f7f7,#ddd); border:0; border-radius:15px; }
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismLight"] .question-intr { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismLight"] .question-intr::before { corner-shape:unset; border-radius:15px; }
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismLight"] pre { background:linear-gradient(0deg,#f7f7f7,#ddd); background:linear-gradient(0deg,#f7f7f7,#ddd) !important; border:0 !important; border-radius:6px; }
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismLight"] pre { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismLight"] pre::before { corner-shape:unset; border-radius:6px; }
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismDark"] .question-intr { background:linear-gradient(180deg,#333340,#17172f); border:0; border-radius:15px; }
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismDark"] .question-intr { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismDark"] .question-intr::before { corner-shape:unset; border-radius:15px; }
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismDark"] pre { background:linear-gradient(180deg,#333340,#17172f); background:linear-gradient(180deg,#333340,#17172f) !important; border:0 !important; border-radius:6px; }
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismDark"] pre { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismDark"] pre::before { corner-shape:unset; border-radius:6px; }
.wiki-tutorial-links { margin-top: 12px; padding-top: 9px; border-top: 1px solid #ebeef5; line-height: 1.9; }
.wiki-tutorial-heading { font-weight: 600; color: #606266; }
.wiki-tutorial-heading i { color: #409eff; margin-right: 4px; }
.wiki-tutorial-item { padding-left: 8px; }
.wiki-tutorial-item i { color: #909399; margin-right: 5px; }
.ai-debug-panel { min-height: 180px; padding: 10px 4px; }
.ai-debug-alert { margin: 0 0 14px; }
.ai-debug-overview { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
.ai-debug-card { margin: 12px 0; border-color: #e4eaf1; }
.ai-debug-card-title { color: #4a5b70; font-weight: 600; }
.ai-debug-card-title i { margin-right: 5px; color: #409eff; }
.ai-debug-card p { white-space: pre-wrap; line-height: 1.65; }
.ai-debug-questions, .ai-debug-list-section ul { padding-left: 24px; line-height: 1.8; }
.ai-debug-deep-heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.ai-debug-deep-advice { margin: 14px 0; white-space: pre-wrap; line-height: 1.7; }
.ai-debug-collapse { margin-top: 12px; }
.ai-debug-list-section { margin-top: 16px; }
.ai-debug-list-section h4 { margin: 0 0 6px; color: #4a5b70; }
.ai-debug-encouragement { color: #67c23a; }
.ai-debug-actions { display: flex; justify-content: flex-end; margin-top: 12px; }
.ai-guide-panel { min-height: 180px; padding: 10px 4px; }
.ai-guide-alert { margin: 0 0 14px; }
.ai-guide-quota { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
.ai-guide-steps { margin: 10px 0 18px; }
.ai-guide-step-card { border-color: #e4eaf1; }
.ai-guide-step-title { display: flex; align-items: flex-start; gap: 10px; margin-bottom: 16px; }
.ai-guide-step-title h3 { margin: 2px 0 0; color: #303133; font-size: 17px; line-height: 1.55; }
.ai-guide-question-card,
.ai-guide-thought-card { margin-top: 12px; border-color: #e9edf2; }
.ai-guide-subheading { color: #4a5b70; font-weight: 600; }
.ai-guide-subheading i { margin-right: 5px; color: #409eff; }
.ai-guide-actions { display: flex; justify-content: flex-end; flex-wrap: wrap; gap: 8px; margin-top: 18px; }
.ai-guide-panel ::v-deep .el-steps--simple {
  padding: 13px 8%;
  border-radius: 4px;
  background: var(--hoj-surface-soft, #f5f7fa) !important;
  color: var(--hoj-text, #303133) !important;
}
.ai-guide-panel ::v-deep .el-steps--simple .el-step__title {
  color: var(--hoj-text-secondary, #606266) !important;
}
.ai-guide-panel ::v-deep .el-steps--simple .el-step__title.is-process {
  color: var(--hoj-accent, #409eff) !important;
}
.ai-guide-panel ::v-deep .el-steps--simple .el-step__title.is-success {
  color: var(--hoj-text, #303133) !important;
}
.ai-guide-pseudocode {
  max-height: 60vh;
  overflow: auto;
  margin: 0;
  padding: 16px;
  border: 1px solid var(--hoj-border, #dcdfe6);
  border-radius: 6px;
  background: var(--hoj-code-bg, #f8f8f9) !important;
  color: var(--hoj-text, #303133) !important;
  white-space: pre-wrap;
  word-break: break-word;
}
.ai-guide-pseudocode code {
  color: inherit !important;
  background: transparent !important;
}
</style>
