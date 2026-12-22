<template>
  <div class="">
    <template v-if="!mobileNar">
      <div id="header" class="hoj-navbar">
        <el-menu class="hoj-navbar__menu"
          :default-active="activeMenuName"
          mode="horizontal"
          router
          active-text-color="#2196f3"
          text-color="#495060"
        >
          <div class="logo">
            <el-tooltip
              :content="$t('m.Click_To_Change_Web_Language')"
              placement="bottom"
              effect="dark"
            >
              <el-image
                style="width: 139px; height: 50px"
                :src="imgUrl"
                fit="scale-down"
                @click="changeWebLanguage"
              ></el-image>
            </el-tooltip>
          </div>
          <template v-if="mode == 'defalut'">
            <el-menu-item index="/home"
              ><i class="el-icon-s-home"></i>{{ $t('m.NavBar_Home') }}</el-menu-item
            >
            <el-menu-item index="/problem"
              ><i class="el-icon-s-grid"></i
              >{{ $t('m.NavBar_Problem') }}</el-menu-item
            >
            <el-menu-item index="/training"
              ><i class="el-icon-s-claim"></i
              >{{ $t('m.NavBar_Training') }}</el-menu-item
            >
            <el-menu-item index="/contest"
              ><i class="el-icon-trophy"></i
              >{{ $t('m.NavBar_Contest') }}</el-menu-item
            >
            <el-menu-item index="/status"
              ><i class="el-icon-s-marketing"></i
              >{{ $t('m.NavBar_Status') }}</el-menu-item
            >
            <el-submenu index="rank" popper-class="hoj-navbar-dropdown">
              <template slot="title"
                ><i class="el-icon-s-data"></i>{{ $t('m.NavBar_Rank') }}</template
              >
              <el-menu-item index="/acm-rank">{{
                $t('m.NavBar_ACM_Rank')
              }}</el-menu-item>
              <el-menu-item index="/oi-rank">{{
                $t('m.NavBar_OI_Rank')
              }}</el-menu-item>
            </el-submenu>
            <el-menu-item index="/discussion"
              v-if="websiteConfig.openPublicDiscussion"
              ><i class="el-icon-s-comment"></i
              >{{ $t('m.NavBar_Discussion') }}</el-menu-item
            >
            <el-menu-item index="/group"
              ><i
                class="fa fa-users navbar-icon"
              ></i
              >{{ $t('m.NavBar_Group') }}</el-menu-item
            >
            <el-menu-item v-if="wikiFeatureEnabled" index="/oiwiki"><i class="el-icon-reading"></i>{{ $t('m.Feature_AlgorithmLearning') }}</el-menu-item>
            <el-submenu index="about" popper-class="hoj-navbar-dropdown">
              <template slot="title"
                ><i class="el-icon-info"></i>{{ $t('m.NavBar_About') }}</template
              >
              <el-menu-item index="/introduction">{{
                $t('m.NavBar_Introduction')
              }}</el-menu-item>
              <el-menu-item index="/developer">{{
                $t('m.NavBar_Developer')
              }}</el-menu-item>
            </el-submenu>
            <el-menu-item index="/configuration"
              ><i
                class="el-icon-setting"
              ></i
              >{{ $t('m.NavBar_Configuration') }}</el-menu-item
            >
        </template>
        <template v-else-if="mode == 'training'">
          <el-menu-item index="/home"
              ><i class="el-icon-s-home"></i>{{ $t('m.NavBar_Back_Home') }}</el-menu-item
            >
            <template v-if="$route.params.groupID">
              <el-menu-item :index="'/group/' + $route.params.groupID"
              ><i
                class="fa fa-users navbar-icon"
              ></i
              >{{ $t('m.NavBar_Group_Home') }}</el-menu-item>
            </template>
            <el-menu-item :index="getTrainingHomePath()"
              ><i class="el-icon-s-claim"></i>{{ $t('m.NavBar_Training_Home') }}</el-menu-item
            >
            <el-menu-item :index="getTrainingProblemListPath()"
              ><i class="fa fa-list navbar-icon"></i>{{ $t('m.Problem_List') }}</el-menu-item
            >
        </template>
        <template v-else-if="mode == 'contest'">
          <el-menu-item index="/home"
              ><i class="el-icon-s-home"></i>{{ $t('m.NavBar_Back_Home') }}</el-menu-item
            >
            <el-menu-item :index="'/contest/' + $route.params.contestID"
              ><i class="el-icon-trophy"></i>{{ $t('m.NavBar_Contest_Home') }}</el-menu-item
            >
            <el-menu-item :index="'/contest/' + $route.params.contestID + '/problems'"
              ><i class="fa fa-list navbar-icon"></i>{{ $t('m.Problem_List') }}</el-menu-item
            >
            <el-menu-item :index="'/contest/' + $route.params.contestID + '/submissions?onlyMine=true'"
              ><i class="el-icon-menu"></i>{{ $t('m.NavBar_Contest_Own_Submission') }}</el-menu-item
            >
            <el-menu-item :index="'/contest/' + $route.params.contestID + '/rank'"
              ><i class="fa fa-bar-chart navbar-icon"></i>{{ $t('m.NavBar_Contest_Rank') }}</el-menu-item
            >
        </template>
        <template v-else-if="mode == 'group'">
          <el-menu-item index="/home"
              ><i class="el-icon-s-home"></i>{{ $t('m.NavBar_Back_Home') }}</el-menu-item
            >
            <template v-if="$route.params.groupID">
              <el-menu-item :index="'/group/' + $route.params.groupID"
              ><i
                class="fa fa-users navbar-icon"
              ></i
              >{{ $t('m.NavBar_Group_Home') }}</el-menu-item>
            </template>
            <el-menu-item :index="'/group/' + $route.params.groupID + '/problem'"
              ><i class="fa fa-list navbar-icon"></i>{{ $t('m.Problem_List') }}</el-menu-item
            >
        </template>

          <template v-if="!isAuthenticated">
            <div class="btn-menu">
              <el-button 
                type="primary" 
                size="medium" 
                round
                @click="handleBtnClick('Login')"
                >{{ $t('m.NavBar_Login') }}
              </el-button>
              <el-button
                v-if="websiteConfig.register"
                size="medium"
                round
                @click="handleBtnClick('Register')"
                style="margin-left: 5px"
                >{{ $t('m.NavBar_Register') }}
              </el-button>
            </div>
          </template>
          <template v-else>
            <el-dropdown
              class="drop-menu"
              popper-class="hoj-navbar-dropdown"
              @command="handleRoute"
              placement="bottom"
              trigger="hover"
            >
              <span class="el-dropdown-link">
                {{ userInfo.username }}<i class="el-icon-caret-bottom"></i>
              </span>

              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item command="/user-home">{{
                  $t('m.NavBar_UserHome')
                }}</el-dropdown-item>
                <el-dropdown-item command="/status?onlyMine=true">{{
                  $t('m.NavBar_Submissions')
                }}</el-dropdown-item>
                <el-dropdown-item v-if="problemFavoriteFeatureEnabled" command="/favorate">{{
                  $t('m.NavBar_Favorites')
                }}</el-dropdown-item>
                <el-dropdown-item command="/setting">{{
                  $t('m.NavBar_Setting')
                }}</el-dropdown-item>
                <el-dropdown-item v-if="isAdminRole" command="/admin">{{
                  $t('m.NavBar_Management')
                }}</el-dropdown-item>
                <el-dropdown-item divided command="/logout">{{
                  $t('m.NavBar_Logout')
                }}</el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
            <avatar
              :username="userInfo.username"
              :inline="true"
              :size="30"
              color="#FFF"
              :src="avatar"
              class="drop-avatar"
            ></avatar>
            <el-dropdown
              class="drop-msg"
              popper-class="hoj-navbar-dropdown"
              @command="handleRoute"
              placement="bottom"
            >
              <span class="el-dropdown-link">
                <i class="el-icon-message-solid"></i>
                <svg
                  v-if="
                    unreadMessage.comment > 0 ||
                      unreadMessage.reply > 0 ||
                      unreadMessage.like > 0 ||
                      (mentionFeatureEnabled && unreadMessage.mention > 0) ||
                      unreadMessage.sys > 0 ||
                      unreadMessage.mine > 0
                  "
                  width="10"
                  height="10"
                  style="vertical-align: top;margin-left: -11px;margin-top: 3px;"
                >
                  <circle cx="5" cy="5" r="5" style="fill: red;"></circle>
                </svg>
              </span>

              <el-dropdown-menu slot="dropdown">
                <el-dropdown-item command="/message/discuss">
                  <span>{{ $t('m.DiscussMsg') }}</span>
                  <span class="drop-msg-count" v-if="unreadMessage.comment > 0">
                    <MsgSvg :total="unreadMessage.comment"></MsgSvg>
                  </span>
                </el-dropdown-item>
                <el-dropdown-item command="/message/reply">
                  <span>{{ $t('m.ReplyMsg') }}</span>
                  <span class="drop-msg-count" v-if="unreadMessage.reply > 0">
                    <MsgSvg :total="unreadMessage.reply"></MsgSvg>
                  </span>
                </el-dropdown-item>
                <el-dropdown-item command="/message/like">
                  <span>{{ $t('m.LikeMsg') }}</span>
                  <span class="drop-msg-count" v-if="unreadMessage.like > 0">
                    <MsgSvg :total="unreadMessage.like"></MsgSvg>
                  </span>
                </el-dropdown-item>
                <el-dropdown-item v-if="mentionFeatureEnabled" command="/message/mention">
                  <span>{{ $t('m.Mention_Me') }}</span>
                  <span class="drop-msg-count" v-if="unreadMessage.mention > 0">
                    <MsgSvg :total="unreadMessage.mention"></MsgSvg>
                  </span>
                </el-dropdown-item>
                <el-dropdown-item command="/message/sys">
                  <span>{{ $t('m.SysMsg') }}</span>
                  <span class="drop-msg-count" v-if="unreadMessage.sys > 0">
                    <MsgSvg :total="unreadMessage.sys"></MsgSvg>
                  </span>
                </el-dropdown-item>
                <el-dropdown-item command="/message/mine">
                  <span>{{ $t('m.MineMsg') }}</span>
                  <span class="drop-msg-count" v-if="unreadMessage.mine > 0">
                    <MsgSvg :total="unreadMessage.mine"></MsgSvg>
                  </span>
                </el-dropdown-item>
              </el-dropdown-menu>
            </el-dropdown>
          </template>
        </el-menu>
      </div>
      <div id="header-hidden">
      </div>
    </template>
    <template v-else>
      <div style="top:0px;left:0px;">
      <mu-appbar class="mobile-nav hoj-navbar" color="primary">
        <mu-button icon slot="left" @click="opendrawer = !opendrawer">
          <i class="el-icon-s-unfold"></i>
        </mu-button>
        <el-tooltip
            :content="$t('m.Click_To_Change_Web_Language')"
            placement="bottom"
            effect="dark"
          >
          <span @click="changeWebLanguage">
          {{
            websiteConfig.shortName ? websiteConfig.shortName : 'OJ'
          }}
          </span>
        </el-tooltip>
        <mu-button
          flat
          slot="right"
          @click="handleBtnClick('Login')"
          v-show="!isAuthenticated"
          >{{ $t('m.NavBar_Login') }}</mu-button
        >
        <mu-button
          flat
          slot="right"
          @click="handleBtnClick('Register')"
          v-show="!isAuthenticated && websiteConfig.register"
          >{{ $t('m.NavBar_Register') }}</mu-button
        >

        <mu-menu slot="right" v-show="isAuthenticated" :open.sync="openmsgmenu">
          <mu-button flat>
            <mu-icon value=":el-icon-message-solid" size="24"></mu-icon>
            <svg
              v-if="
                unreadMessage.comment > 0 ||
                  unreadMessage.reply > 0 ||
                  unreadMessage.like > 0 ||
                  (mentionFeatureEnabled && unreadMessage.mention > 0) ||
                  unreadMessage.sys > 0 ||
                  unreadMessage.mine > 0
              "
              width="10"
              height="10"
              style="margin-left: -11px;margin-top: -13px;"
            >
              <circle cx="5" cy="5" r="5" style="fill: red;"></circle>
            </svg>
          </mu-button>
          <mu-list slot="content" @change="handleCommand">
            <mu-list-item button value="/message/discuss">
              <mu-list-item-content>
                <mu-list-item-title>
                  {{ $t('m.DiscussMsg') }}
                  <span class="drop-msg-count" v-if="unreadMessage.comment > 0">
                    <MsgSvg :total="unreadMessage.comment"></MsgSvg>
                  </span>
                </mu-list-item-title>
              </mu-list-item-content>
            </mu-list-item>
            <mu-divider></mu-divider>
            <mu-list-item button value="/message/reply">
              <mu-list-item-content>
                <mu-list-item-title>
                  {{ $t('m.ReplyMsg') }}
                  <span class="drop-msg-count" v-if="unreadMessage.reply > 0">
                    <MsgSvg :total="unreadMessage.reply"></MsgSvg>
                  </span>
                </mu-list-item-title>
              </mu-list-item-content>
            </mu-list-item>
            <mu-divider></mu-divider>
            <mu-list-item button value="/message/like">
              <mu-list-item-content>
                <mu-list-item-title>
                  {{ $t('m.LikeMsg') }}
                  <span class="drop-msg-count" v-if="unreadMessage.like > 0">
                    <MsgSvg :total="unreadMessage.like"></MsgSvg>
                  </span>
                </mu-list-item-title>
              </mu-list-item-content>
            </mu-list-item>
            <mu-divider></mu-divider>
            <mu-list-item v-if="mentionFeatureEnabled" button value="/message/mention">
              <mu-list-item-content>
                <mu-list-item-title>
                  {{ $t('m.Mention_Me') }}
                  <span class="drop-msg-count" v-if="unreadMessage.mention > 0">
                    <MsgSvg :total="unreadMessage.mention"></MsgSvg>
                  </span>
                </mu-list-item-title>
              </mu-list-item-content>
            </mu-list-item>
            <mu-divider v-if="mentionFeatureEnabled"></mu-divider>
            <mu-list-item button value="/message/sys">
              <mu-list-item-content>
                <mu-list-item-title>
                  {{ $t('m.SysMsg') }}
                  <span class="drop-msg-count" v-if="unreadMessage.sys > 0">
                    <MsgSvg :total="unreadMessage.sys"></MsgSvg>
                  </span>
                </mu-list-item-title>
              </mu-list-item-content>
            </mu-list-item>
            <mu-divider></mu-divider>

            <mu-list-item button value="/message/mine">
              <mu-list-item-content>
                <mu-list-item-title>
                  {{ $t('m.MineMsg') }}
                  <span class="drop-msg-count" v-if="unreadMessage.mine > 0">
                    <MsgSvg :total="unreadMessage.mine"></MsgSvg>
                  </span>
                </mu-list-item-title>
              </mu-list-item-content>
            </mu-list-item>
          </mu-list>
        </mu-menu>

        <mu-menu
          slot="right"
          v-if="isAuthenticated"
          :open.sync="openusermenu"
        >
          <mu-button flat>
            <avatar
              :username="userInfo.username"
              :inline="true"
              :size="30"
              color="#FFF"
              :src="avatar"
              :title="userInfo.username"
            ></avatar>
            <i class="el-icon-caret-bottom"></i>
          </mu-button>
          <mu-list slot="content" @change="handleCommand">
            <mu-list-item button value="/user-home">
              <mu-list-item-content>
                <mu-list-item-title>{{
                  $t('m.NavBar_UserHome')
                }}</mu-list-item-title>
              </mu-list-item-content>
            </mu-list-item>
            <mu-divider></mu-divider>
            <mu-list-item button value="/status?onlyMine=true">
              <mu-list-item-content>
                <mu-list-item-title>{{
                  $t('m.NavBar_Submissions')
                }}</mu-list-item-title>
              </mu-list-item-content>
            </mu-list-item>
            <mu-divider></mu-divider>
            <mu-list-item v-if="problemFavoriteFeatureEnabled" button value="/favorate">
              <mu-list-item-content>
                <mu-list-item-title>{{
                  $t('m.NavBar_Favorites')
                }}</mu-list-item-title>
              </mu-list-item-content>
            </mu-list-item>
            <mu-divider v-if="problemFavoriteFeatureEnabled"></mu-divider>
            <mu-list-item button value="/setting">
              <mu-list-item-content>
                <mu-list-item-title>{{
                  $t('m.NavBar_Setting')
                }}</mu-list-item-title>
              </mu-list-item-content>
            </mu-list-item>
            <mu-divider></mu-divider>
            <mu-list-item button value="/admin" v-show="isAdminRole">
              <mu-list-item-content>
                <mu-list-item-title>{{
                  $t('m.NavBar_Management')
                }}</mu-list-item-title>
              </mu-list-item-content>
            </mu-list-item>
            <mu-divider></mu-divider>

            <mu-list-item button value="/logout">
              <mu-list-item-content>
                <mu-list-item-title>{{
                  $t('m.NavBar_Logout')
                }}</mu-list-item-title>
              </mu-list-item-content>
            </mu-list-item>
          </mu-list>
        </mu-menu>
      </mu-appbar>

      <mu-appbar style="width: 100%;">
        <!--占位，刚好占领导航栏的高度-->
      </mu-appbar>

      <mu-drawer :open.sync="opendrawer" :docked="false" :right="false">
        <mu-list toggle-nested>
          <mu-list-item
            button
            to="/home"
            @click="opendrawer = !opendrawer"
            active-class="mobile-menu-active"
          >
            <mu-list-item-action>
              <mu-icon value=":el-icon-s-home" size="24"></mu-icon>
            </mu-list-item-action>
            <mu-list-item-title>{{ $t('m.NavBar_Home') }}</mu-list-item-title>
          </mu-list-item>

          <mu-list-item
            button
            to="/problem"
            @click="opendrawer = !opendrawer"
            active-class="mobile-menu-active"
          >
            <mu-list-item-action>
              <mu-icon value=":el-icon-s-grid" size="24"></mu-icon>
            </mu-list-item-action>
            <mu-list-item-title>{{
              $t('m.NavBar_Problem')
            }}</mu-list-item-title>
          </mu-list-item>

          <mu-list-item
            button
            to="/training"
            @click="opendrawer = !opendrawer"
            active-class="mobile-menu-active"
          >
            <mu-list-item-action>
              <mu-icon value=":el-icon-s-claim" size="24"></mu-icon>
            </mu-list-item-action>
            <mu-list-item-title>{{
              $t('m.NavBar_Training')
            }}</mu-list-item-title>
          </mu-list-item>

          <mu-list-item
            button
            to="/contest"
            @click="opendrawer = !opendrawer"
            active-class="mobile-menu-active"
          >
            <mu-list-item-action>
              <mu-icon value=":el-icon-trophy" size="24"></mu-icon>
            </mu-list-item-action>
            <mu-list-item-title>{{
              $t('m.NavBar_Contest')
            }}</mu-list-item-title>
          </mu-list-item>

          <mu-list-item
            button
            to="/status"
            @click="opendrawer = !opendrawer"
            active-class="mobile-menu-active"
          >
            <mu-list-item-action>
              <mu-icon value=":el-icon-s-marketing" size="24"></mu-icon>
            </mu-list-item-action>
            <mu-list-item-title>{{ $t('m.NavBar_Status') }}</mu-list-item-title>
          </mu-list-item>

          <mu-list-item
            button
            :ripple="false"
            nested
            :open="openSideMenu === 'rank'"
            @toggle-nested="openSideMenu = arguments[0] ? 'rank' : ''"
          >
            <mu-list-item-action>
              <mu-icon value=":el-icon-s-data" size="24"></mu-icon>
            </mu-list-item-action>
            <mu-list-item-title>{{ $t('m.NavBar_Rank') }}</mu-list-item-title>
            <mu-list-item-action>
              <mu-icon
                class="toggle-icon"
                size="24"
                value=":el-icon-arrow-down"
              ></mu-icon>
            </mu-list-item-action>
            <mu-list-item
              button
              :ripple="false"
              slot="nested"
              to="/acm-rank"
              @click="opendrawer = !opendrawer"
              active-class="mobile-menu-active"
            >
              <mu-list-item-title>{{
                $t('m.NavBar_ACM_Rank')
              }}</mu-list-item-title>
            </mu-list-item>
            <mu-list-item
              button
              :ripple="false"
              slot="nested"
              to="/oi-rank"
              @click="opendrawer = !opendrawer"
              active-class="mobile-menu-active"
            >
              <mu-list-item-title>{{
                $t('m.NavBar_OI_Rank')
              }}</mu-list-item-title>
            </mu-list-item>
          </mu-list-item>

          <mu-list-item
            v-if="websiteConfig.openPublicDiscussion"
            button
            to="/discussion"
            @click="opendrawer = !opendrawer"
            active-class="mobile-menu-active"
          >
            <mu-list-item-action>
              <mu-icon value=":fa fa-comments" size="24"></mu-icon>
            </mu-list-item-action>
            <mu-list-item-title>{{
              $t('m.NavBar_Discussion')
            }}</mu-list-item-title>
          </mu-list-item>

          <mu-list-item
            button
            to="/group"
            @click="opendrawer = !opendrawer"
            active-class="mobile-menu-active"
          >
            <mu-list-item-action>
              <mu-icon value=":fa fa-users" size="24"></mu-icon>
            </mu-list-item-action>
            <mu-list-item-title>{{ $t('m.NavBar_Group') }}</mu-list-item-title>
          </mu-list-item>

          <mu-list-item
            v-if="wikiFeatureEnabled"
            button
            to="/oiwiki"
            @click="opendrawer = !opendrawer"
            active-class="mobile-menu-active"
          >
            <mu-list-item-action><mu-icon value=":el-icon-reading" size="24"></mu-icon></mu-list-item-action>
            <mu-list-item-title>{{ $t('m.Feature_AlgorithmLearning') }}</mu-list-item-title>
          </mu-list-item>

          <mu-list-item
            button
            :ripple="false"
            nested
            :open="openSideMenu === 'about'"
            @toggle-nested="openSideMenu = arguments[0] ? 'about' : ''"
          >
            <mu-list-item-action>
              <mu-icon value=":el-icon-info" size="24"></mu-icon>
            </mu-list-item-action>
            <mu-list-item-title>{{ $t('m.NavBar_About') }}</mu-list-item-title>
            <mu-list-item-action>
              <mu-icon
                class="toggle-icon"
                size="24"
                value=":el-icon-arrow-down"
              ></mu-icon>
            </mu-list-item-action>
            <mu-list-item
              button
              :ripple="false"
              slot="nested"
              to="/introduction"
              @click="opendrawer = !opendrawer"
              active-class="mobile-menu-active"
            >
              <mu-list-item-title>{{
                $t('m.NavBar_Introduction')
              }}</mu-list-item-title>
            </mu-list-item>
            <mu-list-item
              button
              :ripple="false"
              slot="nested"
              to="/developer"
              @click="opendrawer = !opendrawer"
              active-class="mobile-menu-active"
            >
              <mu-list-item-title>{{
                $t('m.NavBar_Developer')
              }}</mu-list-item-title>
            </mu-list-item>
          </mu-list-item>

          <mu-list-item
            button
            to="/configuration"
            @click="opendrawer = !opendrawer"
            active-class="mobile-menu-active"
          >
            <mu-list-item-action>
              <mu-icon value=":el-icon-setting" size="24"></mu-icon>
            </mu-list-item-action>
            <mu-list-item-title>{{ $t('m.NavBar_Configuration') }}</mu-list-item-title>
          </mu-list-item>

        </mu-list>
      </mu-drawer>
    </div>  
    </template>
    
    <el-dialog
      :visible.sync="modalVisible"
      width="370px"
      class="dialog"
      custom-class="hoj-navbar-dialog"
      :title="title"
      :close-on-click-modal="false"
    >
      <component :is="modalStatus.mode" v-if="modalVisible"></component>
      <div slot="footer" style="display: none"></div>
    </el-dialog>
  </div>
</template>
<script>
import Login from '@/components/oj/common/Login';
import Register from '@/components/oj/common/Register';
import ResetPwd from '@/components/oj/common/ResetPassword';
import MsgSvg from '@/components/oj/msg/msgSvg';
import { mapGetters, mapActions } from 'vuex';
import Avatar from 'vue-avatar';
import api from '@/common/api';
import { getSelectedOj } from '@/common/oj';
import { isOjSpecialFeatureEnabled, OJ_SPECIAL_FEATURES_SETTINGS_EVENT } from '@/common/ojSpecialFeatures';
import { SMART_HOJ_STYLES_CHANGED_EVENT } from '@/common/smartHoj';
import { getPageRepairConfig, PAGE_REPAIR_SETTINGS_EVENT } from '@/common/pageRepair';
export default {
  components: {
    Login,
    Register,
    ResetPwd,
    Avatar,
    MsgSvg,
  },
  beforeCreate() {
    this._headerResizeObserver = null;
    this._observedHeaderElement = null;
    this._headerHeightFrame = null;
    this._windowResizeHandler = null;
    this._navFitFrame = null;
    this._desktopNavRequiredWidth = 0;
    this._isNavBarDestroying = false;
  },
  created(){
    window.addEventListener(OJ_SPECIAL_FEATURES_SETTINGS_EVENT, this.refreshSpecialFeatureFlags);
    window.addEventListener(SMART_HOJ_STYLES_CHANGED_EVENT, this.handleSmartHojStylesChanged);
    window.addEventListener(PAGE_REPAIR_SETTINGS_EVENT, this.refreshPageRepairSettings);
    this.navbarAutoFitEnabled = getPageRepairConfig(getSelectedOj()).navbarAutoFit;
    this.page_width();
    this._windowResizeHandler = this.handleWindowResize;
    window.addEventListener('resize', this._windowResizeHandler);
  },
  mounted() {
    this.switchMode();
    this.observeHeaderHeight();
    this.setHiddenHeaderHeight();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!this._isNavBarDestroying) {
          this.setHiddenHeaderHeight();
          this.scheduleNavFitCheck();
        }
      });
    }
    if (this.isAuthenticated) {
      this.getUnreadMsgCount();
      this.msgTimer = setInterval(() => {
        this.getUnreadMsgCount();
      }, 120 * 1000);
    }
  },
  beforeDestroy() {
    this._isNavBarDestroying = true;
    clearInterval(this.msgTimer);
    window.removeEventListener(OJ_SPECIAL_FEATURES_SETTINGS_EVENT, this.refreshSpecialFeatureFlags);
    window.removeEventListener(SMART_HOJ_STYLES_CHANGED_EVENT, this.handleSmartHojStylesChanged);
    window.removeEventListener(PAGE_REPAIR_SETTINGS_EVENT, this.refreshPageRepairSettings);
    if (this._windowResizeHandler) window.removeEventListener('resize', this._windowResizeHandler);
    if (this._headerResizeObserver) {
      this._headerResizeObserver.disconnect();
      this._headerResizeObserver = null;
    }
    this._observedHeaderElement = null;
    if (this._headerHeightFrame !== null) {
      window.cancelAnimationFrame(this._headerHeightFrame);
      this._headerHeightFrame = null;
    }
    if (this._navFitFrame !== null) {
      window.cancelAnimationFrame(this._navFitFrame);
      this._navFitFrame = null;
    }
  },
  data() {
    return {
      mentionFeatureEnabled: isOjSpecialFeatureEnabled(getSelectedOj(), 'mentionMe'),
      wikiFeatureEnabled: isOjSpecialFeatureEnabled(getSelectedOj(), 'algorithmLearning'),
      problemFavoriteFeatureEnabled: isOjSpecialFeatureEnabled(getSelectedOj(), 'problemFavorite'),
      navbarAutoFitEnabled: getPageRepairConfig(getSelectedOj()).navbarAutoFit,
      mode:'defalut',
      centerDialogVisible: false,
      mobileNar: false,
      opendrawer: false,
      openusermenu: false,
      openmsgmenu: false,
      openSideMenu: '',
      imgUrl: require('@/assets/logo.png'),
      avatarStyle:
        'display: inline-flex;width: 30px;height: 30px;border-radius: 50%;align-items: center;justify-content: center;text-align: center;user-select: none;',
    };
  },
  methods: {
    ...mapActions(['changeModalStatus']),
    refreshSpecialFeatureFlags() {
      this.mentionFeatureEnabled = isOjSpecialFeatureEnabled(getSelectedOj(), 'mentionMe');
      this.wikiFeatureEnabled = isOjSpecialFeatureEnabled(getSelectedOj(), 'algorithmLearning');
      this.problemFavoriteFeatureEnabled = isOjSpecialFeatureEnabled(getSelectedOj(), 'problemFavorite');
      this.$nextTick(this.scheduleNavFitCheck);
    },
    page_width() {
      const screenWidth = window.innerWidth || window.screen.width;
      if (!this.navbarAutoFitEnabled) {
        this._desktopNavRequiredWidth = 0;
        this.setMobileNavMode(screenWidth < 992);
        return;
      }
      if (screenWidth < 992) {
        this.setMobileNavMode(true);
        return;
      }

      if (this.mobileNar) {
        // Use the last measured one-row capacity to switch back only when the full desktop
        // navigation can fit, avoiding a desktop/mobile layout oscillation near the boundary.
        const requiredWidth = this._desktopNavRequiredWidth;
        if (requiredWidth && screenWidth < Math.max(992, requiredWidth + 16)) return;
        this.setMobileNavMode(false);
        return;
      }
      this.scheduleNavFitCheck();
    },
    setMobileNavMode(mobile) {
      if (this.mobileNar === mobile) {
        if (!mobile) this.scheduleNavFitCheck();
        return;
      }
      this.mobileNar = mobile;
      this.$nextTick(() => {
        this.observeHeaderHeight();
        if (!mobile) this.scheduleNavFitCheck();
      });
    },
    scheduleNavFitCheck() {
      if (this._isNavBarDestroying || this.mobileNar || this._navFitFrame !== null) return;
      this.$nextTick(() => {
        if (this._isNavBarDestroying || this.mobileNar || this._navFitFrame !== null) return;
        this._navFitFrame = window.requestAnimationFrame(() => {
          this._navFitFrame = null;
          this.checkDesktopNavFit();
        });
      });
    },
    checkDesktopNavFit() {
      if (this._isNavBarDestroying || this.mobileNar || !this.navbarAutoFitEnabled) return;
      const header = document.getElementById('header');
      const menu = header && header.querySelector('.hoj-navbar__menu');
      if (!menu) return;
      const visibleItems = Array.from(menu.children).filter((item) => {
        const style = window.getComputedStyle(item);
        return style.display !== 'none' && style.visibility !== 'hidden' && item.getBoundingClientRect().width > 0;
      });
      const requiredWidth = visibleItems.reduce((width, item) => {
        const style = window.getComputedStyle(item);
        return width + item.getBoundingClientRect().width +
          (parseFloat(style.marginLeft) || 0) + (parseFloat(style.marginRight) || 0);
      }, 0) + 16;
      const availableWidth = menu.getBoundingClientRect().width;
      this._desktopNavRequiredWidth = Math.ceil(requiredWidth);
      if (requiredWidth > availableWidth + 1) this.setMobileNavMode(true);
    },
    refreshPageRepairSettings() {
      this.navbarAutoFitEnabled = getPageRepairConfig(getSelectedOj()).navbarAutoFit;
      if (!this.navbarAutoFitEnabled) this._desktopNavRequiredWidth = 0;
      this.$nextTick(this.page_width);
    },
    handleSmartHojStylesChanged() {
      if (!this.navbarAutoFitEnabled) return;
      const screenWidth = window.innerWidth || window.screen.width;
      this._desktopNavRequiredWidth = 0;
      if (screenWidth >= 992 && this.mobileNar) {
        // Re-measure the desktop variant after a Smart HOJ preset changes its styling.
        this.setMobileNavMode(false);
      } else {
        this.scheduleNavFitCheck();
      }
    },
    handleWindowResize() {
      this.page_width();
      this.setHiddenHeaderHeight();
    },
    observeHeaderHeight() {
      const header = document.getElementById('header');
      if (this._observedHeaderElement === header && this._headerResizeObserver) {
        this.setHiddenHeaderHeight();
        return;
      }
      if (this._headerResizeObserver) {
        this._headerResizeObserver.disconnect();
        this._headerResizeObserver = null;
      }
      this._observedHeaderElement = header;
      if (header && typeof ResizeObserver !== 'undefined') {
        this._headerResizeObserver = new ResizeObserver(() => {
          this.setHiddenHeaderHeight();
          this.scheduleNavFitCheck();
        });
        this._headerResizeObserver.observe(header);
        const menu = header.querySelector('.hoj-navbar__menu');
        if (menu) {
          Array.from(menu.children).forEach((item) => this._headerResizeObserver.observe(item));
        }
      }
      this.setHiddenHeaderHeight();
    },
    handleBtnClick(mode) {
      this.changeModalStatus({
        mode,
        visible: true,
      });
    },
    openConfiguration() {
      if (this.$route.path !== '/configuration') this.$router.push('/configuration')
    },
    handleRoute(route) {
      //电脑端导航栏路由跳转事件
      if (route && route.split('/')[1] != 'admin') {
        this.$router.push(route);
      } else {
        window.open('/admin/');
      }
    },
    handleCommand(route) {
      // 移动端导航栏路由跳转事件
      this.openusermenu = false;
      this.openmsgmenu = false;
      if (route && route.split('/')[1] != 'admin') {
        this.$router.push(route);
      } else {
        window.open('/admin/');
      }
    },
    getUnreadMsgCount() {
      api.getUnreadMsgCount().then((res) => {
        const responseData = res && res.data && res.data.data ? res.data.data : {};
        const data = Object.assign({
          comment: 0,
          reply: 0,
          mention: 0,
          like: 0,
          sys: 0,
          mine: 0
        }, responseData);
        this.$store.dispatch('updateUnreadMessageCount', data);
        const sumMsg = ['comment', 'reply', 'mention', 'like', 'mine', 'sys']
          .reduce((total, key) => total + (Number(data[key]) || 0), 0);
        if (sumMsg > 0) {
          if (this.webLanguage == 'zh-CN') {
            this.$notify.info({
              title: this.$t('m.Unread_Message_Title'),
              message: this.$t('m.Unread_Message_Notice', {
                username: this.userInfo.username,
                count: sumMsg
              }),
              position: 'bottom-right',
              duration: 5000,
            });
          } else {
            this.$notify.info({
              title: this.$t('m.Unread_Message_Title'),
              message: this.$t('m.Unread_Message_Notice', {
                username: this.userInfo.username,
                count: sumMsg
              }),
              position: 'bottom-right',
              duration: 5000,
            });
          }
        }
      });
    },
    changeWebLanguage() {
      this.$store.commit('changeWebLanguage', { language: this.webLanguage == 'zh-CN' ? 'en-US' : 'zh-CN' });
      this.$nextTick(this.scheduleNavFitCheck);
    },
    setHiddenHeaderHeight() {
      if (this._isNavBarDestroying || this._headerHeightFrame !== null) return;
      this._headerHeightFrame = window.requestAnimationFrame(() => {
        this._headerHeightFrame = null;
        if (this._isNavBarDestroying || this.mobileNar) return;
        const header = document.getElementById('header');
        const placeholder = document.getElementById('header-hidden');
        if (!header || !placeholder) return;
        const headerHeight = Math.ceil(header.getBoundingClientRect().height);
        if (headerHeight > 0 && placeholder.style.height !== `${headerHeight}px`) {
          placeholder.style.height = `${headerHeight}px`;
        }
      });
    },
    switchMode(){
      if(this.$route.meta.fullScreenSource){
        this.mode = this.$route.meta.fullScreenSource;
      }else{
        this.mode = 'defalut';
      }
    },
    getTrainingHomePath(){
      let tid = this.$route.params.trainingID
      let gid = this.$route.params.groupID
      if(gid){
        return `/group/${gid}/training/${tid}`;
      }else{
        return `/training/${tid}`;
      }
    },
    getTrainingProblemListPath(){
      let tid = this.$route.params.trainingID
      let gid = this.$route.params.groupID
      if(gid){
        return `/group/${gid}/training/${tid}/problems`;
      }else{
        return `/training/${tid}/problems`;
      }
    }
  },
  computed: {
    ...mapGetters([
      'modalStatus',
      'userInfo',
      'isAuthenticated',
      'isAdminRole',
      'token',
      'websiteConfig',
      'unreadMessage',
      'webLanguage',
    ]),
    avatar() {
      return this.$store.getters.userInfo.avatar;
    },
    activeMenuName() {
      if (this.$route.path.split('/')[1] == 'submission-detail') {
        return '/status';
      } else if (this.$route.path.split('/')[1] == 'discussion-detail') {
        return '/discussion';
      }
      return '/' + this.$route.path.split('/')[1];
    },
    modalVisible: {
      get() {
        return this.modalStatus.visible;
      },
      set(value) {
        this.changeModalStatus({ visible: value });
      },
    },
    title: {
      get() {
        let ojName = this.websiteConfig.shortName
          ? this.websiteConfig.shortName
          : 'OJ';
        if (this.modalStatus.mode == 'ResetPwd') {
          return this.$i18n.t('m.Dialog_Reset_Password') + ' - ' + ojName;
        } else {
          return (
            this.$i18n.t('m.Dialog_' + this.modalStatus.mode) + ' - ' + ojName
          );
        }
      },
    },
  },
  watch: {
    isAuthenticated() {
      this.$nextTick(this.scheduleNavFitCheck);
      if (this.isAuthenticated) {
        if (this.msgTimer) {
          clearInterval(this.msgTimer);
        }
        this.getUnreadMsgCount();
        this.msgTimer = setInterval(() => {
          this.getUnreadMsgCount();
        }, 120 * 1000);
      } else {
        clearInterval(this.msgTimer);
      }
    },
    $route(){
      this.switchMode();
      this.$nextTick(() => {
        this.observeHeaderHeight();
        this.page_width();
      });
    },
    webLanguage() {
      this.$nextTick(this.scheduleNavFitCheck);
    },
    websiteConfig: {
      deep: true,
      handler() {
        this.$nextTick(this.scheduleNavFitCheck);
      }
    }
  },
};
</script>
<style scoped>
#header {
  min-width: 300px;
  position: fixed;
  top: 0;
  left: 0;
  height: auto;
  width: 100%;
  z-index: 2000;
  /* background-color: #fff; */
  box-shadow: 0 1px 5px 0 rgba(0, 0, 0, 0.1);
}
.mobile-nav {
  position: fixed;
  left: 0px;
  top: 0px;
  z-index: 2500;
  height: auto;
  width: 100%;
}

#drawer {
  position: fixed;
  left: 0px;
  bottom: 0px;
  z-index: 1000;
  width: 100%;
  box-shadow: 00px 0px 00px rgb(255, 255, 255), 0px 0px 10px rgb(255, 255, 255),
    0px 0px 0px rgb(255, 255, 255), 1px 1px 0px rgb(218, 218, 218);
}

.logo {
  cursor: pointer;
  margin-left: 2%;
  margin-right: 2%;
  float: left;
  width: 139px;
  height: 42px;
  margin-top: 5px;
}
.el-dropdown-link {
  cursor: pointer;
  color: #409eff !important;
}
.el-icon-arrow-down {
  font-size: 18px;
}
.drop-menu {
  float: right;
  margin-right: 30px;
  position: relative;
  font-weight: 500;
  right: 10px;
  margin-top: 18px;
  font-size: 18px;
}
.drop-avatar {
  float: right;
  margin-right: 15px;
  position: relative;
  margin-top: 16px;
}
.drop-msg {
  float: right;
  font-size: 25px;
  margin-right: 10px;
  position: relative;
  margin-top: 13px;
}
.drop-msg-count {
  margin-left: 2px;
}
.btn-menu {
  font-size: 16px;
  float: right;
  margin-right: 10px;
  margin-top: 12px;
}
/deep/ .el-dialog {
  border-radius: 10px !important;
  text-align: center;
}
/deep/ .el-dialog__header .el-dialog__title {
  font-size: 22px;
  font-weight: 600;
  font-family: Arial, Helvetica, sans-serif;
  line-height: 1em;
  color: #4e4e4e;
}
.el-submenu__title i {
  color: #495060 !important;
}
.el-menu-item {
  padding: 0 13px;
}
.el-menu-item:hover, .el-menu .el-menu-item:hover{
  border-bottom: 2px solid #2474b5 !important;
}
.el-menu .el-menu-item:hover,
.el-menu .el-menu-item.is-active,
.el-submenu .el-submenu__title:hover,
.el-submenu.is-active > .el-submenu__title {
  outline: 0 !important;
  color: #2E95FB !important;
  background: transparent !important;
  background-image: none !important;
  transition: all .2s ease;
}
.el-menu--horizontal .el-menu .el-menu-item:hover,
.el-submenu /deep/ .el-submenu__title:hover {
  color: #2E95FB !important;
  background: transparent !important;
  background-image: none !important;
}
.el-menu-item i {
  color: #495060;
}
.is-active .el-submenu__title i,
.is-active {
  color: #2196f3 !important;
}
.el-menu-item.is-active i {
  color: #2196f3 !important;
}
.navbar-icon{
  margin-right: 5px !important;
  width: 24px !important;
  text-align: center !important;
}
</style>
