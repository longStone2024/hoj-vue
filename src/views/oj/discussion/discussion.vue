<template>
  <div class="smart-hoj-scoped">
    <div id="discussion-detail-content" class="container" v-loading="loading">
      <div class="title-article" style="text-align: left">
        <h1 class="title" id="sharetitle">
          <span>{{ discussion.title }}</span>
          <el-button
            type="primary"
            size="mini"
            style="margin-left:5px;vertical-align:middle;"
            v-if="discussion.pid"
            @click="toProblem(discussion.pid)"
            >{{ $t('m.Go_to_problem') }}</el-button
          >
        </h1>
        <div class="title-msg">
          <span>
            <a
              class="c999"
              @click="getInfoByUsername(discussion.uid, discussion.author)"
              :title="discussion.author"
            >
              <avatar
                :username="discussion.author"
                :inline="true"
                :size="26"
                color="#FFF"
                class="user-avatar"
                :src="discussion.avatar"
              ></avatar>
              <span class="user-name">{{ discussion.author }}</span>
            </a>
            <span v-if="discussion.titleName">
              <el-tag effect="dark" size="small" :color="discussion.titleColor">
                {{ discussion.titleName }}
              </el-tag>
            </span>
          </span>
          <span
            class="role-root role"
            title="Super Administrator"
            v-if="discussion.role == 'root'"
            >SPA</span
          >
          <span
            class="role-admin role"
            title="Administrator"
            v-if="discussion.role == 'admin'"
            >ADM</span
          >
          <span class="c999" style="padding:0 6px;"
            ><i class="el-icon-folder-opened"> {{ $t('m.Category') }}：</i
            ><a
              class="c999"
              @click="toAllDiscussionByCid(discussion.categoryId)"
              >{{ discussion.categoryName }}</a
            ></span
          >
          <span class="c999"
            ><i class="fa fa-thumbs-o-up"></i
            ><span> {{ $t('m.Likes') }}：{{ discussion.likeNum }}</span></span
          >
          <span class="c999"
            ><i class="fa fa-eye"></i
            ><span> {{ $t('m.Views') }}：{{ discussion.viewNum }}</span></span
          >

          <a
            @click="showReportDialog = true"
            class="report"
            :title="$t('m.Report')"
            ><i class="fa fa-envira"></i><span>{{ $t('m.Report') }}</span></a
          >
          <button
            v-if="copyMarkdownEnabled"
            type="button"
            class="copy-discussion-markdown"
            :title="$t('m.Discussion_CopyMarkdown')"
            @click="copyDiscussionMarkdown"
          >
            <i class="el-icon-document-copy"></i>
            <span>{{ $t('m.Discussion_CopyMarkdown') }}</span>
          </button>
          <a
            @click="toLikeDiscussion(discussion.id, true)"
            class="like"
            :title="$t('m.Like')"
            v-if="!discussion.hasLike"
          >
            <i class="fa fa-thumbs-o-up"></i>
            <span>{{ $t('m.Like') }}</span></a
          >
          <a
            @click="toLikeDiscussion(discussion.id, false)"
            class="like"
            :title="$t('m.Liked')"
            v-else
          >
            <i class="fa fa-thumbs-up"></i> <span>{{ $t('m.Liked') }}</span></a
          >

          <span>
            <i class="fa fa-clock-o"> {{ $t('m.Release_Time') }}：</i>
            <span>
              <el-tooltip
                :content="discussion.gmtCreate | localtime"
                placement="top"
              >
                <span>{{ discussion.gmtCreate | fromNow }}</span>
              </el-tooltip>
            </span>
          </span>

          <span style="padding:0 6px;" v-show="userInfo.uid == discussion.uid"
            ><a style="color:#8fb0c9" @click="showEditDiscussionDialog = true"
              ><i class="el-icon-edit-outline"> {{ $t('m.Edit') }}</i></a
            ></span
          >
        </div>
      </div>
      <div class="discussion-outline-layout">
        <div class="body-article">
          <Markdown
            :isAvoidXss="discussion.role != 'root'&&discussion.role != 'admin'"
            :content="discussionContent">
          </Markdown>
        </div>
        <DiscussionOutline
          :source="discussionContent"
          content-selector="#discussion-detail-content"
          id-prefix="discussion-outline"
        />
      </div>
    </div>
    <el-dialog
      :title="$t('m.Report')"
      :visible.sync="showReportDialog"
      width="350px"
    >
      <el-form label-position="top" :model="report">
        <el-form-item :label="$t('m.Tags')" required>
          <el-checkbox-group v-model="report.tagList">
            <el-checkbox label="垃圾广告"></el-checkbox>
            <el-checkbox label="违法违规"></el-checkbox>
            <el-checkbox label="色情低俗"></el-checkbox>
            <el-checkbox label="赌博诈骗"></el-checkbox>
            <el-checkbox label="恶意骂战"></el-checkbox>
            <el-checkbox label="恶意抄袭"></el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item :label="$t('m.Report_Reason')" required>
          <el-input
            type="textarea"
            v-model="report.content"
            :placeholder="$t('m.Report_Reason')"
            maxlength="200"
            show-word-limit
            :rows="4"
          >
          </el-input>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button type="danger" @click.native="showReportDialog = false">{{
          $t('m.Cancel')
        }}</el-button>
        <el-button type="primary" @click.native="submitReport">{{
          $t('m.OK')
        }}</el-button>
      </span>
    </el-dialog>

    <!--编辑讨论对话框-->
    <el-dialog
      :title="discussionDialogTitle"
      :visible.sync="showEditDiscussionDialog"
      :fullscreen="true"
      @open="onOpenEditDialog"
    >
      <el-form label-position="top" :model="discussion">
        <el-form-item :label="$t('m.Discussion_title')" required>
          <el-input
            v-model="discussion.title"
            :placeholder="$t('m.Discussion_title')"
            class="title-input"
          >
          </el-input>
        </el-form-item>
        <el-form-item :label="$t('m.Discussion_Desc')" required>
          <el-input
            v-model="discussion.description"
            :placeholder="$t('m.Discussion_Desc')"
            class="title-input"
          >
          </el-input>
        </el-form-item>
        <el-form-item :label="$t('m.Discussion_Category')" required>
          <el-select v-model="discussion.categoryId" placeholder="---" disabled>
            <el-option
              :label="discussion.categoryName"
              :value="discussion.categoryId"
            >
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item
          :label="$t('m.Discussion_top')"
          required
          v-if="isAdminRole"
        >
          <el-switch v-model="discussion.topPriority"> </el-switch>
        </el-form-item>
        <el-form-item :label="$t('m.Discussion_content')" required>
          <Editor :value.sync="discussion.content"></Editor>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button
          type="danger"
          @click.native="showEditDiscussionDialog = false"
          >{{ $t('m.Cancel') }}</el-button
        >
        <el-button type="primary" @click.native="submitDiscussion">{{
          $t('m.OK')
        }}</el-button>
      </span>
    </el-dialog>
    <comment :did="$route.params.discussionID"></comment>
  </div>
</template>

<script>
import api from '@/common/api';
import myMessage from '@/common/message';
import { addCodeBtn } from '@/common/codeblock';
import Avatar from 'vue-avatar';
import { mapGetters, mapActions } from 'vuex';
const Editor = () => import('@/components/admin/Editor.vue');
const comment = () => import('@/components/oj/comment/comment');
import Markdown from '@/components/oj/common/Markdown';
import DiscussionOutline from '@/components/oj/common/DiscussionOutline.vue';
import { rewriteRelativeMarkdownImageUrls } from '@/common/ojMarkdown';
import { getDiscussionCopyMarkdownEnabled } from '@/common/discussionQuickJump';

export default {
  components: {
    comment,
    Avatar,
    Markdown,
    DiscussionOutline,
    Editor,
  },
  data() {
    return {
      discussion: {
        author: 'HOJ',
        avatar: '',
      },
      query: {
        currentPage: 1,
        did: null,
      },
      discussionID: 0,
      showEditDiscussionDialog: false,
      discussionDialogTitle: 'Edit Discussion',
      showReportDialog: false,
      report: {
        tagList: [],
        content: '',
      },
      loading: false,
      copyMarkdownEnabled: getDiscussionCopyMarkdownEnabled(),
    };
  },
  mounted() {
    window.addEventListener('hoj:discussion-copy-markdown-changed', this.onCopyMarkdownSettingChanged);
    this.init();
  },
  beforeDestroy() {
    window.removeEventListener('hoj:discussion-copy-markdown-changed', this.onCopyMarkdownSettingChanged);
  },
  methods: {
    ...mapActions(['changeDomTitle']),
    onCopyMarkdownSettingChanged(event) {
      this.copyMarkdownEnabled = !!(event && event.detail);
    },
    async copyDiscussionMarkdown() {
      const markdown = String(this.discussion && this.discussion.content || '');
      try {
        let copied = false;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          try {
            await navigator.clipboard.writeText(markdown);
            copied = true;
          } catch (error) {
            // Fall back for browsers that expose Clipboard API but deny permission.
          }
        }
        if (!copied) {
          const field = document.createElement('textarea');
          field.value = markdown;
          field.setAttribute('readonly', '');
          field.style.position = 'fixed';
          field.style.opacity = '0';
          document.body.appendChild(field);
          try {
            field.select();
            copied = document.execCommand('copy');
          } finally {
            document.body.removeChild(field);
          }
        }
        if (!copied) throw new Error('copy failed');
        myMessage.success(this.$i18n.t('m.Copied_successfully'));
      } catch (error) {
        myMessage.error(this.$i18n.t('m.Copied_failed'));
      }
    },
    init() {
      this.routeName = this.$route.name;
      this.discussionID = this.$route.params.discussionID || '';
      this.loading = true;
      api.getDiscussion(this.discussionID).then(
        (res) => {
          this.discussion = res.data.data;
          this.changeDomTitle({ title: this.discussion.title });
          this.$nextTick((_) => {
            addCodeBtn();
          });
          this.loading = false;
        },
        (err) => {
          this.loading = false;
        }
      );
    },

    getInfoByUsername(uid, username) {
      this.$router.push({
        path: '/user-home',
        query: { uid, username },
      });
    },

    toAllDiscussionByCid(cid) {
      this.$router.push({
        path: '/discussion',
        query: { cid },
      });
    },

    toProblem(pid) {
      let groupID = this.$route.params.groupID;
      if (groupID) {
        this.$router.push({
          name: 'GroupProblemDetails',
          params: { problemID: pid, groupID: groupID },
        });
      } else {
        this.$router.push({
          name: 'ProblemDetails',
          params: { problemID: pid },
        });
      }
    },

    toLikeDiscussion(did, toLike) {
      if (!this.isAuthenticated) {
        myMessage.warning(this.$i18n.t('m.Please_login_first'));
        return;
      }
      api.toLikeDiscussion(did, toLike).then((res) => {
        if (toLike) {
          this.discussion.likeNum++;
          this.discussion.hasLike = true;
          myMessage.success(this.$i18n.t('m.Like_Successfully'));
        } else {
          myMessage.success(this.$i18n.t('m.Cancel_Like_Successfully'));
          this.discussion.likeNum--;
          this.discussion.hasLike = false;
        }
      });
    },
    submitDiscussion() {
      // 默认为题目的讨论添加题号格式
      let discussion = Object.assign({}, this.discussion);
      // 不要影响动态数据
      delete discussion.viewNum;
      delete discussion.likeNum;
      api.updateDiscussion(discussion).then((res) => {
        myMessage.success(this.$i18n.t('m.Update_Successfully'));
        this.showEditDiscussionDialog = false;
        this.init();
      });
    },
    submitReport() {
      if (!this.isAuthenticated) {
        myMessage.warning(this.$i18n.t('m.Please_login_first'));
        return;
      }
      if (this.report.tagList.length == 0 && !this.report.content) {
        myMessage.warning(
          this.$i18n.t('m.The_report_label_and_reason_cannot_be_empty')
        );
        return;
      }
      var reportMsg = '';
      for (let i = 0; i < this.report.tagList.length; i++) {
        reportMsg += '#' + this.report.tagList[i] + '# ';
      }
      reportMsg += this.report.content;
      let discussionReport = {
        reporter: this.userInfo.username,
        content: reportMsg,
        did: this.discussionID,
      };
      api.toReportDiscussion(discussionReport).then((res) => {
        myMessage.success(this.$i18n.t('m.Send_successfully'));
        this.showReportDialog = false;
      });
    },
  },
  computed: {
    ...mapGetters(['isAuthenticated', 'isAdminRole', 'userInfo']),
    discussionContent() {
      return rewriteRelativeMarkdownImageUrls(this.discussion && this.discussion.content);
    },
  },
  watch: {
    isAuthenticated(newVal, oldVal) {
      if (newVal != oldVal) {
        this.init();
      }
    },
  },
};
</script>

<style scoped>
/deep/ .el-dialog__body {
  padding: 0px 20px;
}
.container {
  box-sizing: border-box;
  background-color: #fff;
  box-shadow: 0 2px 12px 0 rgb(0 0 0 / 10%);
  border: 1px solid #ebeef5;
  margin-bottom: 20px;
}
.title-article {
  background: #fff;
  overflow: hidden;
  padding: 10px 20px;
  position: relative;
  text-align: center;
}
.title-article h1.title {
  font-size: 25px;
  font-weight: 600;
  color: #34495e;
  padding: 0 0 10px;
  width: 80%;
  line-height: 32px;
  word-break: break-all;
}
.title-article .title-msg {
  margin-bottom: 0px;
  font-size: 12px;
  color: #999;
}
.title-article .title-msg span {
  margin-right: 2px;
}
.title-article .title-msg span a.c999 {
  color: #999 !important;
}
.title-article .title-msg span a.c999:hover {
  color: #007bff !important;
  text-decoration: none;
}
.user-avatar {
  vertical-align: middle;
}
.user-name {
  margin: 0 0.25rem !important;
}
.title-article .title-msg a.report {
  position: absolute;
  top: 30px;
  right: 5px;
  color: #4caf50 !important;
  font-weight: bold;
  font-size: 14px;
}
.title-article .title-msg .copy-discussion-markdown {
  position: absolute;
  top: 27px;
  right: 145px;
  border: 0;
  padding: 0;
  background: transparent;
  color: #409eff;
  font: inherit;
  font-weight: bold;
  cursor: pointer;
}
.title-article .title-msg .copy-discussion-markdown:hover { color: #66b1ff; }
.title-article .title-msg a.like {
  position: absolute;
  top: 30px;
  right: 68px;
  color: #ff6700 !important;
  font-weight: bold;
  font-size: 14px;
}
@media screen and (max-width: 768px) {
  .title-article .title-msg a.report {
    top: 50px !important;
    right: 12px !important;
  }
  .title-article .title-msg a.like {
    top: 24px !important;
    right: 12px !important;
  }
  .title-article .title-msg .copy-discussion-markdown {
    top: 24px !important;
    right: 80px !important;
  }
}

.discussion-outline-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: start;
  gap: 14px;
  padding: 0 16px 16px;
}
.body-article {
  min-width: 0;
  background: #fff;
  overflow: hidden;
  width: 100%;
  padding: 20px;
  text-align: left;
  font-size: 14px;
  line-height: 1.6;
}
@media screen and (max-width: 767px) {
  .discussion-outline-layout { grid-template-columns: minmax(0, 1fr); }
}


/* Smart HOJ component-owned rules; scoped automatically by Vue Loader. */
.smart-hoj-scoped[data-smart-hoj-style="defaultLight"] .title-article .title-msg span a.c999 { color:#24292e !important; }
.smart-hoj-scoped[data-smart-hoj-style="defaultLight"] .container { background:rgba(255,255,255,0.69); backdrop-filter:blur(20px) !important; border-radius:15px; border:0; }
.smart-hoj-scoped[data-smart-hoj-style="defaultLight"] .container { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="defaultLight"] .container::before { corner-shape:unset; border-radius:15px; }
.smart-hoj-scoped[data-smart-hoj-style="defaultLight"] .title-article { background:transparent; }
.smart-hoj-scoped[data-smart-hoj-style="defaultLight"] .body-article { background:transparent; }
.smart-hoj-scoped[data-smart-hoj-style="defaultDark"] .title-article .title-msg span a.c999 { color:#fff !important; }
.smart-hoj-scoped[data-smart-hoj-style="defaultDark"] .container { background:rgba(55,55,63,0.69); backdrop-filter:blur(20px) !important; border-radius:15px; border:0; }
.smart-hoj-scoped[data-smart-hoj-style="defaultDark"] .container { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="defaultDark"] .container::before { corner-shape:unset; border-radius:15px; }
.smart-hoj-scoped[data-smart-hoj-style="defaultDark"] .title-article { background:transparent; }
.smart-hoj-scoped[data-smart-hoj-style="defaultDark"] .body-article { background:transparent; }
.smart-hoj-scoped[data-smart-hoj-style="classicLight"] .title-article .title-msg span a.c999 { color:#24292e !important; }
.smart-hoj-scoped[data-smart-hoj-style="classicLight"] .container { background:rgba(255,255,255,0.753); backdrop-filter:blur(20px) !important; border-radius:10px; border:0; }
.smart-hoj-scoped[data-smart-hoj-style="classicLight"] .container { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="classicLight"] .container::before { corner-shape:unset; border-radius:10px; }
.smart-hoj-scoped[data-smart-hoj-style="classicLight"] .title-article { background:transparent; }
.smart-hoj-scoped[data-smart-hoj-style="classicLight"] .body-article { background:transparent; }
.smart-hoj-scoped[data-smart-hoj-style="classicDark"] .title-article .title-msg span a.c999 { color:#fff !important; }
.smart-hoj-scoped[data-smart-hoj-style="classicDark"] .container { background:rgba(55,55,63,0.753); backdrop-filter:blur(20px) !important; border-radius:10px; border:0; }
.smart-hoj-scoped[data-smart-hoj-style="classicDark"] .container { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="classicDark"] .container::before { corner-shape:unset; border-radius:10px; }
.smart-hoj-scoped[data-smart-hoj-style="classicDark"] .title-article { background:transparent; }
.smart-hoj-scoped[data-smart-hoj-style="classicDark"] .body-article { background:transparent; }
.smart-hoj-scoped[data-smart-hoj-style="materialLight"] .title-article .title-msg span a.c999 { color:#24292e !important; }
.smart-hoj-scoped[data-smart-hoj-style="materialLight"] .container { background:#fff; backdrop-filter:blur(0) !important; border-radius:6px; border:0; }
.smart-hoj-scoped[data-smart-hoj-style="materialLight"] .container { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="materialLight"] .container::before { corner-shape:unset; border-radius:6px; }
.smart-hoj-scoped[data-smart-hoj-style="materialLight"] .title-article { background:transparent; }
.smart-hoj-scoped[data-smart-hoj-style="materialLight"] .body-article { background:transparent; }
.smart-hoj-scoped[data-smart-hoj-style="materialDark"] .title-article .title-msg span a.c999 { color:#fff !important; }
.smart-hoj-scoped[data-smart-hoj-style="materialDark"] .container { background:#37373f; backdrop-filter:blur(0) !important; border-radius:6px; border:0; }
.smart-hoj-scoped[data-smart-hoj-style="materialDark"] .container { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="materialDark"] .container::before { corner-shape:unset; border-radius:6px; }
.smart-hoj-scoped[data-smart-hoj-style="materialDark"] .title-article { background:transparent; }
.smart-hoj-scoped[data-smart-hoj-style="materialDark"] .body-article { background:transparent; }
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismLight"] .title-article .title-msg span a.c999 { color:#24292e !important; }
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismLight"] .container { background:linear-gradient(180deg,#f7f7f7,#ddd); backdrop-filter:blur(0) !important; border-radius:15px; border:0; }
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismLight"] .container { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismLight"] .container::before { corner-shape:unset; border-radius:15px; }
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismLight"] .title-article { background:transparent; }
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismLight"] .body-article { background:transparent; }
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismDark"] .title-article .title-msg span a.c999 { color:#fff !important; }
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismDark"] .container { background:linear-gradient(180deg,#333340,#17172f); backdrop-filter:blur(0) !important; border-radius:15px; border:0; }
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismDark"] .container { transform:translateZ(0); }
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismDark"] .container::before { corner-shape:unset; border-radius:15px; }
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismDark"] .title-article { background:transparent; }
.smart-hoj-scoped[data-smart-hoj-style="skeuomorphismDark"] .body-article { background:transparent; }
</style>
