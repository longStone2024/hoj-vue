<template>
  <div class="">
    <template v-if="!mobileNar">
      <div id="header" class="hoj-navbar">
        <el-menu class="hoj-navbar__menu"
          :default-active="activeMenuName"
          mode="horizontal"
          :collapse="isMenuCollapsed"
          router
          :background-color="navbarDarkMode ? 'var(--hoj-surface)' : undefined"
          :active-text-color="navbarDarkMode ? '#ffd04b' : '#2196f3'"
          :text-color="navbarDarkMode ? '#fff' : '#495060'"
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
            <el-menu-item index="/home"><el-tooltip :content="$t('m.NavBar_Home')" placement="bottom" effect="dark" :disabled="!isMenuCollapsed"><span class="navbar-tooltip-trigger"><i class="el-icon-s-home"></i></span></el-tooltip>
              <span class="navbar-menu-label">{{ $t('m.NavBar_Home') }}</span></el-menu-item
            >
            <el-menu-item index="/problem"><el-tooltip :content="$t('m.NavBar_Problem')" placement="bottom" effect="dark" :disabled="!isMenuCollapsed"><span class="navbar-tooltip-trigger"><i class="el-icon-s-grid"></i
              ></span></el-tooltip>
              <span class="navbar-menu-label">{{ $t('m.NavBar_Problem') }}</span></el-menu-item
            >
            <el-menu-item index="/training"><el-tooltip :content="$t('m.NavBar_Training')" placement="bottom" effect="dark" :disabled="!isMenuCollapsed"><span class="navbar-tooltip-trigger"><i class="el-icon-s-claim"></i
              ></span></el-tooltip>
              <span class="navbar-menu-label">{{ $t('m.NavBar_Training') }}</span></el-menu-item
            >
            <el-menu-item index="/contest"><el-tooltip :content="$t('m.NavBar_Contest')" placement="bottom" effect="dark" :disabled="!isMenuCollapsed"><span class="navbar-tooltip-trigger"><i class="el-icon-trophy"></i
              ></span></el-tooltip>
              <span class="navbar-menu-label">{{ $t('m.NavBar_Contest') }}</span></el-menu-item
            >
            <el-menu-item index="/status"><el-tooltip :content="$t('m.NavBar_Status')" placement="bottom" effect="dark" :disabled="!isMenuCollapsed"><span class="navbar-tooltip-trigger"><i class="el-icon-s-marketing"></i
              ></span></el-tooltip>
              <span class="navbar-menu-label">{{ $t('m.NavBar_Status') }}</span></el-menu-item
            >
            <el-submenu index="rank" popper-class="hoj-navbar-dropdown">
              <template slot="title"><i class="el-icon-s-data"></i><span class="navbar-menu-label">{{ $t('m.NavBar_Rank') }}</span></template>
              <el-menu-item index="/acm-rank">
              <span class="navbar-menu-label">{{ $t('m.NavBar_ACM_Rank') }}</span></el-menu-item>
              <el-menu-item index="/oi-rank">
              <span class="navbar-menu-label">{{ $t('m.NavBar_OI_Rank') }}</span></el-menu-item>
            </el-submenu>
            <el-menu-item index="/discussion"
              v-if="websiteConfig.openPublicDiscussion"><el-tooltip :content="$t('m.NavBar_Discussion')" placement="bottom" effect="dark" :disabled="!isMenuCollapsed"><span class="navbar-tooltip-trigger"><i class="el-icon-s-comment"></i
              ></span></el-tooltip>
              <span class="navbar-menu-label">{{ $t('m.NavBar_Discussion') }}</span></el-menu-item
            >
            <el-menu-item index="/group"><el-tooltip :content="$t('m.NavBar_Group')" placement="bottom" effect="dark" :disabled="!isMenuCollapsed"><span class="navbar-tooltip-trigger"><i
                class="el-icon-user-solid"
              ></i
              ></span></el-tooltip>
              <span class="navbar-menu-label">{{ $t('m.NavBar_Group') }}</span></el-menu-item
            >
            <el-menu-item v-if="oiCompetitionFeatureEnabled" index="/oi-competition">
              <el-tooltip :content="$t('m.NavBar_Competition')" placement="bottom" effect="dark" :disabled="!isMenuCollapsed"><span class="navbar-tooltip-trigger"><i class="el-icon-trophy"></i></span></el-tooltip>
              <span class="navbar-menu-label">{{ $t('m.NavBar_Competition') }}</span></el-menu-item>
            <el-menu-item v-if="wikiFeatureEnabled && !visualizationFeatureEnabled" index="/oiwiki"><el-tooltip :content="$t('m.Feature_AlgorithmLearning')" placement="bottom" effect="dark" :disabled="!isMenuCollapsed"><span class="navbar-tooltip-trigger"><i class="el-icon-reading"></i></span></el-tooltip>
              <span class="navbar-menu-label">{{ $t('m.Feature_AlgorithmLearning') }}</span></el-menu-item>
            <el-menu-item v-if="visualizationFeatureEnabled && !wikiFeatureEnabled" index="/visualization"><el-tooltip :content="$t('m.Feature_AlgorithmVisualization')" placement="bottom" effect="dark" :disabled="!isMenuCollapsed"><span class="navbar-tooltip-trigger"><i class="el-icon-view"></i></span></el-tooltip>
              <span class="navbar-menu-label">{{ $t('m.Feature_AlgorithmVisualization') }}</span></el-menu-item>
            <el-submenu v-if="wikiFeatureEnabled && visualizationFeatureEnabled" index="algorithm" popper-class="hoj-navbar-dropdown">
              <template slot="title"><i class="el-icon-reading"></i><span class="navbar-menu-label">{{ $t('m.NavBar_Algorithm') }}</span></template>
              <el-menu-item index="/oiwiki"><span class="navbar-menu-label">{{ $t('m.Feature_AlgorithmLearning') }}</span></el-menu-item>
              <el-menu-item index="/visualization"><span class="navbar-menu-label">{{ $t('m.Feature_AlgorithmVisualization') }}</span></el-menu-item>
            </el-submenu>
            <el-menu-item v-if="networkClipboardFeatureEnabled" index="/clipboard"><el-tooltip :content="$t('m.Clipboard_Title')" placement="bottom" effect="dark" :disabled="!isMenuCollapsed"><span class="navbar-tooltip-trigger"><i class="el-icon-connection"></i></span></el-tooltip>
              <span class="navbar-menu-label">{{ $t('m.Clipboard_Title') }}</span></el-menu-item>
            <el-submenu index="about" popper-class="hoj-navbar-dropdown">
              <template slot="title"><i class="el-icon-info"></i><span class="navbar-menu-label">{{ $t('m.NavBar_About') }}</span></template>
              <el-menu-item index="/introduction">
              <span class="navbar-menu-label">{{ $t('m.NavBar_Introduction') }}</span></el-menu-item>
              <el-menu-item index="/developer">
              <span class="navbar-menu-label">{{ $t('m.NavBar_Developer') }}</span></el-menu-item>
              <el-menu-item index="/element-markdown-guide">
                <span class="navbar-menu-label">{{ $t('m.NavBar_ElementMarkdownGuide') }}</span>
              </el-menu-item>
            </el-submenu>
            <el-menu-item index="/configuration"><el-tooltip :content="$t('m.NavBar_Configuration')" placement="bottom" effect="dark" :disabled="!isMenuCollapsed"><span class="navbar-tooltip-trigger"><i
                class="el-icon-setting"
              ></i
              ></span></el-tooltip>
              <span class="navbar-menu-label">{{ $t('m.NavBar_Configuration') }}</span></el-menu-item
            >
        </template>
        <template v-else-if="mode == 'training'">
          <el-menu-item index="/home"><el-tooltip :content="$t('m.NavBar_Back_Home')" placement="bottom" effect="dark" :disabled="!isMenuCollapsed"><span class="navbar-tooltip-trigger"><i class="el-icon-s-home"></i></span></el-tooltip>
              <span class="navbar-menu-label">{{ $t('m.NavBar_Back_Home') }}</span></el-menu-item
            >
            <template v-if="$route.params.groupID">
              <el-menu-item :index="'/group/' + $route.params.groupID"><el-tooltip :content="$t('m.NavBar_Group_Home')" placement="bottom" effect="dark" :disabled="!isMenuCollapsed"><span class="navbar-tooltip-trigger"><i
                class="el-icon-user-solid"
              ></i
              ></span></el-tooltip>
              <span class="navbar-menu-label">{{ $t('m.NavBar_Group_Home') }}</span></el-menu-item>
            </template>
            <el-menu-item :index="getTrainingHomePath()"><el-tooltip :content="$t('m.NavBar_Training_Home')" placement="bottom" effect="dark" :disabled="!isMenuCollapsed"><span class="navbar-tooltip-trigger"><i class="el-icon-s-claim"></i></span></el-tooltip>
              <span class="navbar-menu-label">{{ $t('m.NavBar_Training_Home') }}</span></el-menu-item
            >
            <el-menu-item :index="getTrainingProblemListPath()"><el-tooltip :content="$t('m.Problem_List')" placement="bottom" effect="dark" :disabled="!isMenuCollapsed"><span class="navbar-tooltip-trigger"><i class="el-icon-s-grid"></i></span></el-tooltip>
              <span class="navbar-menu-label">{{ $t('m.Problem_List') }}</span></el-menu-item
            >
        </template>
        <template v-else-if="mode == 'contest'">
          <el-menu-item index="/home"><el-tooltip :content="$t('m.NavBar_Back_Home')" placement="bottom" effect="dark" :disabled="!isMenuCollapsed"><span class="navbar-tooltip-trigger"><i class="el-icon-s-home"></i></span></el-tooltip>
              <span class="navbar-menu-label">{{ $t('m.NavBar_Back_Home') }}</span></el-menu-item
            >
            <el-menu-item :index="'/contest/' + $route.params.contestID"><el-tooltip :content="$t('m.NavBar_Contest_Home')" placement="bottom" effect="dark" :disabled="!isMenuCollapsed"><span class="navbar-tooltip-trigger"><i class="el-icon-trophy"></i></span></el-tooltip>
              <span class="navbar-menu-label">{{ $t('m.NavBar_Contest_Home') }}</span></el-menu-item
            >
            <el-menu-item :index="'/contest/' + $route.params.contestID + '/problems'"><el-tooltip :content="$t('m.Problem_List')" placement="bottom" effect="dark" :disabled="!isMenuCollapsed"><span class="navbar-tooltip-trigger"><i class="el-icon-s-grid"></i></span></el-tooltip>
              <span class="navbar-menu-label">{{ $t('m.Problem_List') }}</span></el-menu-item
            >
            <el-menu-item :index="'/contest/' + $route.params.contestID + '/submissions?onlyMine=true'"><el-tooltip :content="$t('m.NavBar_Contest_Own_Submission')" placement="bottom" effect="dark" :disabled="!isMenuCollapsed"><span class="navbar-tooltip-trigger"><i class="el-icon-menu"></i></span></el-tooltip>
              <span class="navbar-menu-label">{{ $t('m.NavBar_Contest_Own_Submission') }}</span></el-menu-item
            >
            <el-menu-item :index="'/contest/' + $route.params.contestID + '/rank'"><el-tooltip :content="$t('m.NavBar_Contest_Rank')" placement="bottom" effect="dark" :disabled="!isMenuCollapsed"><span class="navbar-tooltip-trigger"><i class="el-icon-s-data"></i></span></el-tooltip>
              <span class="navbar-menu-label">{{ $t('m.NavBar_Contest_Rank') }}</span></el-menu-item
            >
        </template>
        <template v-else-if="mode == 'group'">
          <el-menu-item index="/home"><el-tooltip :content="$t('m.NavBar_Back_Home')" placement="bottom" effect="dark" :disabled="!isMenuCollapsed"><span class="navbar-tooltip-trigger"><i class="el-icon-s-home"></i></span></el-tooltip>
              <span class="navbar-menu-label">{{ $t('m.NavBar_Back_Home') }}</span></el-menu-item
            >
            <template v-if="$route.params.groupID">
              <el-menu-item :index="'/group/' + $route.params.groupID"><el-tooltip :content="$t('m.NavBar_Group_Home')" placement="bottom" effect="dark" :disabled="!isMenuCollapsed"><span class="navbar-tooltip-trigger"><i
                class="el-icon-user-solid"
              ></i
              ></span></el-tooltip>
              <span class="navbar-menu-label">{{ $t('m.NavBar_Group_Home') }}</span></el-menu-item>
            </template>
            <el-menu-item :index="'/group/' + $route.params.groupID + '/problem'"><el-tooltip :content="$t('m.Problem_List')" placement="bottom" effect="dark" :disabled="!isMenuCollapsed"><span class="navbar-tooltip-trigger"><i class="el-icon-s-grid"></i></span></el-tooltip>
              <span class="navbar-menu-label">{{ $t('m.Problem_List') }}</span></el-menu-item
            >
        </template>

          <template v-if="!isAuthenticated">
            <div class="btn-menu">
              <el-button
                type="primary"
                size="medium"
                round
                @click="handleBtnClick('Login')"
                ><span class="navbar-menu-label">{{ $t('m.NavBar_Login') }}</span>
              </el-button>
              <el-button
                v-if="websiteConfig.register"
                size="medium"
                round
                @click="handleBtnClick('Register')"
                style="margin-left: 5px"
                ><span class="navbar-menu-label">{{ $t('m.NavBar_Register') }}</span>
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
                <el-dropdown-item command="/user-home"><span class="navbar-menu-label">{{ $t('m.NavBar_UserHome') }}</span></el-dropdown-item>
                <el-dropdown-item command="/status?onlyMine=true"><span class="navbar-menu-label">{{ $t('m.NavBar_Submissions') }}</span></el-dropdown-item>
                <el-dropdown-item v-if="problemFavoriteFeatureEnabled" command="/favorate"><span class="navbar-menu-label">{{ $t('m.NavBar_Favorites') }}</span></el-dropdown-item>
                <el-dropdown-item command="/setting"><span class="navbar-menu-label">{{ $t('m.NavBar_Setting') }}</span></el-dropdown-item>
                <el-dropdown-item v-if="isAdminRole" command="/admin"><span class="navbar-menu-label">{{ $t('m.NavBar_Management') }}</span></el-dropdown-item>
                <el-dropdown-item divided command="/logout"><span class="navbar-menu-label">{{ $t('m.NavBar_Logout') }}</span></el-dropdown-item>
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
                  <span><span class="navbar-menu-label">{{ $t('m.DiscussMsg') }}</span></span>
                  <span class="drop-msg-count" v-if="unreadMessage.comment > 0">
                    <MsgSvg :total="unreadMessage.comment"></MsgSvg>
                  </span>
                </el-dropdown-item>
                <el-dropdown-item command="/message/reply">
                  <span><span class="navbar-menu-label">{{ $t('m.ReplyMsg') }}</span></span>
                  <span class="drop-msg-count" v-if="unreadMessage.reply > 0">
                    <MsgSvg :total="unreadMessage.reply"></MsgSvg>
                  </span>
                </el-dropdown-item>
                <el-dropdown-item command="/message/like">
                  <span><span class="navbar-menu-label">{{ $t('m.LikeMsg') }}</span></span>
                  <span class="drop-msg-count" v-if="unreadMessage.like > 0">
                    <MsgSvg :total="unreadMessage.like"></MsgSvg>
                  </span>
                </el-dropdown-item>
                <el-dropdown-item v-if="mentionFeatureEnabled" command="/message/mention">
                  <span><span class="navbar-menu-label">{{ $t('m.Mention_Me') }}</span></span>
                  <span class="drop-msg-count" v-if="unreadMessage.mention > 0">
                    <MsgSvg :total="unreadMessage.mention"></MsgSvg>
                  </span>
                </el-dropdown-item>
                <el-dropdown-item command="/message/sys">
                  <span><span class="navbar-menu-label">{{ $t('m.SysMsg') }}</span></span>
                  <span class="drop-msg-count" v-if="unreadMessage.sys > 0">
                    <MsgSvg :total="unreadMessage.sys"></MsgSvg>
                  </span>
                </el-dropdown-item>
                <el-dropdown-item command="/message/mine">
                  <span><span class="navbar-menu-label">{{ $t('m.MineMsg') }}</span></span>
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
      <mu-appbar
        class="mobile-nav hoj-navbar"
        color="primary"
        :style="navbarDarkMode ? { backgroundColor: 'var(--hoj-surface)', color: '#fff' } : null"
      >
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

      <mu-drawer
        :open.sync="opendrawer"
        :docked="false"
        :right="false"
        :style="navbarDarkMode ? { backgroundColor: 'var(--hoj-surface)', color: '#fff' } : null"
      >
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
              <mu-icon value=":el-icon-s-comment" size="24"></mu-icon>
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
              <mu-icon value=":el-icon-user-solid" size="24"></mu-icon>
            </mu-list-item-action>
            <mu-list-item-title>{{ $t('m.NavBar_Group') }}</mu-list-item-title>
          </mu-list-item>

          <mu-list-item
            v-if="oiCompetitionFeatureEnabled"
            button
            to="/oi-competition"
            @click="opendrawer = !opendrawer"
            active-class="mobile-menu-active"
          >
            <mu-list-item-action><mu-icon value=":el-icon-trophy" size="24"></mu-icon></mu-list-item-action>
            <mu-list-item-title>{{ $t('m.NavBar_Competition') }}</mu-list-item-title>
          </mu-list-item>

          <mu-list-item
            v-if="wikiFeatureEnabled && !visualizationFeatureEnabled"
            button
            to="/oiwiki"
            @click="opendrawer = !opendrawer"
            active-class="mobile-menu-active"
          >
            <mu-list-item-action><mu-icon value=":el-icon-reading" size="24"></mu-icon></mu-list-item-action>
            <mu-list-item-title>{{ $t('m.Feature_AlgorithmLearning') }}</mu-list-item-title>
          </mu-list-item>

          <mu-list-item
            v-if="visualizationFeatureEnabled && !wikiFeatureEnabled"
            button
            to="/visualization"
            @click="opendrawer = !opendrawer"
            active-class="mobile-menu-active"
          >
            <mu-list-item-action><mu-icon value=":el-icon-view" size="24"></mu-icon></mu-list-item-action>
            <mu-list-item-title>{{ $t('m.Feature_AlgorithmVisualization') }}</mu-list-item-title>
          </mu-list-item>

          <mu-list-item
            v-if="wikiFeatureEnabled && visualizationFeatureEnabled"
            button
            :ripple="false"
            nested
            :open="openSideMenu === 'algorithm'"
            @toggle-nested="openSideMenu = arguments[0] ? 'algorithm' : ''"
          >
            <mu-list-item-action><mu-icon value=":el-icon-reading" size="24"></mu-icon></mu-list-item-action>
            <mu-list-item-title>{{ $t('m.NavBar_Algorithm') }}</mu-list-item-title>
            <mu-list-item-action>
              <mu-icon class="toggle-icon" size="24" value=":el-icon-arrow-down"></mu-icon>
            </mu-list-item-action>
            <mu-list-item button :ripple="false" slot="nested" to="/oiwiki" @click="opendrawer = !opendrawer" active-class="mobile-menu-active">
              <mu-list-item-title>{{ $t('m.Feature_AlgorithmLearning') }}</mu-list-item-title>
            </mu-list-item>
            <mu-list-item button :ripple="false" slot="nested" to="/visualization" @click="opendrawer = !opendrawer" active-class="mobile-menu-active">
              <mu-list-item-title>{{ $t('m.Feature_AlgorithmVisualization') }}</mu-list-item-title>
            </mu-list-item>
          </mu-list-item>

          <mu-list-item
            v-if="networkClipboardFeatureEnabled"
            button
            to="/clipboard"
            @click="opendrawer = !opendrawer"
            active-class="mobile-menu-active"
          >
            <mu-list-item-action><mu-icon value=":el-icon-connection" size="24"></mu-icon></mu-list-item-action>
            <mu-list-item-title>{{ $t('m.Clipboard_Title') }}</mu-list-item-title>
          </mu-list-item>

          <mu-list-item
            button
            :ripple="false"
            nested
            :open="openSideMenu === 'about'"
            @toggle-nested="openSideMenu = arguments[0] ? 'about' : ''"
          >
            <mu-list-item-action><mu-icon value=":el-icon-info" size="24"></mu-icon></mu-list-item-action>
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
            <mu-list-item
              button
              :ripple="false"
              slot="nested"
              to="/element-markdown-guide"
              @click="opendrawer = !opendrawer"
              active-class="mobile-menu-active"
            >
              <mu-list-item-title>{{ $t('m.NavBar_ElementMarkdownGuide') }}</mu-list-item-title>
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
import { isAlgorithmVisualizationEnabled } from '@/common/visualization'
import { SMART_HOJ_STYLES_CHANGED_EVENT } from '@/common/smartHoj';
import { getPageRepairConfig, PAGE_REPAIR_SETTINGS_EVENT } from '@/common/pageRepair';
import { JUDGE_STATUS, JUDGE_STATUS_RESERVE } from '@/common/constants';
import {
  getNotificationSettings,
  getJudgeNotificationQueue,
  removeJudgeNotification,
  removePendingJudgeNotification,
  claimJudgeNotificationOnce,
  OJ_NOTIFICATION_SETTINGS_EVENT
} from '@/common/notificationSettings';

const NAVBAR_COLLAPSE_BUFFER = 72;
const NAVBAR_EXPAND_BUFFER = 128;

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
    this._judgeNotificationPolling = false;
    this._judgeNotificationTimer = null;
  },
  created(){
    window.addEventListener(OJ_SPECIAL_FEATURES_SETTINGS_EVENT, this.refreshSpecialFeatureFlags);
    window.addEventListener(SMART_HOJ_STYLES_CHANGED_EVENT, this.handleSmartHojStylesChanged);
    window.addEventListener(PAGE_REPAIR_SETTINGS_EVENT, this.refreshPageRepairSettings);
    window.addEventListener('hoj-theme-change', this.refreshNavbarTheme);
    window.addEventListener(OJ_NOTIFICATION_SETTINGS_EVENT, this.refreshNotificationSettings);
    window.addEventListener('focus', this.handlePageVisibilityChange);
    document.addEventListener('visibilitychange', this.handlePageVisibilityChange);
    this._judgeNotificationTimer = setInterval(this.pollJudgeNotifications, 2500);
    const pageRepairConfig = getPageRepairConfig(getSelectedOj());
    this.navbarAutoFitEnabled = pageRepairConfig.navbarAutoFit;
    this.navbarAutoFitMode = pageRepairConfig.navbarLayoutMode;
    this.refreshNavbarTheme();
    this.page_width();
    this._windowResizeHandler = this.handleWindowResize;
    window.addEventListener('resize', this._windowResizeHandler);
  },
  mounted() {
    this.switchMode();
    this.refreshNavbarTheme();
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
    if (this.isAuthenticated) this.startUnreadMessagePolling(true);
  },
  beforeDestroy() {
    this._isNavBarDestroying = true;
    clearInterval(this.msgTimer);
    clearInterval(this._judgeNotificationTimer);
    window.removeEventListener('focus', this.handlePageVisibilityChange);
    document.removeEventListener('visibilitychange', this.handlePageVisibilityChange);
    window.removeEventListener(OJ_SPECIAL_FEATURES_SETTINGS_EVENT, this.refreshSpecialFeatureFlags);
    window.removeEventListener(SMART_HOJ_STYLES_CHANGED_EVENT, this.handleSmartHojStylesChanged);
    window.removeEventListener(PAGE_REPAIR_SETTINGS_EVENT, this.refreshPageRepairSettings);
    window.removeEventListener('hoj-theme-change', this.refreshNavbarTheme);
    window.removeEventListener(OJ_NOTIFICATION_SETTINGS_EVENT, this.refreshNotificationSettings);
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
      oiCompetitionFeatureEnabled: isOjSpecialFeatureEnabled(getSelectedOj(), 'oiCompetition'),
      wikiFeatureEnabled: isOjSpecialFeatureEnabled(getSelectedOj(), 'algorithmLearning'),
      visualizationFeatureEnabled: isAlgorithmVisualizationEnabled(getSelectedOj()),
      problemFavoriteFeatureEnabled: isOjSpecialFeatureEnabled(getSelectedOj(), 'problemFavorite'),
      networkClipboardFeatureEnabled: isOjSpecialFeatureEnabled(getSelectedOj(), 'networkClipboard'),
      navbarAutoFitEnabled: getPageRepairConfig(getSelectedOj()).navbarAutoFit,
      navbarAutoFitMode: getPageRepairConfig(getSelectedOj()).navbarLayoutMode,
      isMenuCollapsed: false,
      navbarDarkMode: typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme') === 'dark',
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
      this.oiCompetitionFeatureEnabled = isOjSpecialFeatureEnabled(getSelectedOj(), 'oiCompetition');
      this.wikiFeatureEnabled = isOjSpecialFeatureEnabled(getSelectedOj(), 'algorithmLearning');
      this.visualizationFeatureEnabled = isAlgorithmVisualizationEnabled(getSelectedOj());
      this.problemFavoriteFeatureEnabled = isOjSpecialFeatureEnabled(getSelectedOj(), 'problemFavorite');
      this.networkClipboardFeatureEnabled = isOjSpecialFeatureEnabled(getSelectedOj(), 'networkClipboard');
      this.$nextTick(this.scheduleNavFitCheck);
    },
    page_width() {
      const screenWidth = window.innerWidth || window.screen.width;
      if (screenWidth < 992) {
        this.setMenuCollapsed(false);
        this.setMobileNavMode(true);
        return;
      }

      if (this.mobileNar) {
        const isMobileMode = this.navbarAutoFitEnabled && this.navbarAutoFitMode === 'mobile';
        if (isMobileMode && this._desktopNavRequiredWidth &&
          screenWidth < Math.max(992, this._desktopNavRequiredWidth + NAVBAR_EXPAND_BUFFER)) return;
        this.setMobileNavMode(false);
      }

      if (!this.navbarAutoFitEnabled) {
        this._desktopNavRequiredWidth = 0;
        this.setMenuCollapsed(false);
        return;
      }
      if (this.navbarAutoFitMode === 'collapse') {
        this.setMenuCollapsed(true);
        return;
      }
      if (this.navbarAutoFitMode === 'mobile') this.setMenuCollapsed(false);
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
    setMenuCollapsed(collapsed) {
      if (this.isMenuCollapsed === collapsed) return;
      this.isMenuCollapsed = collapsed;
      this.$nextTick(() => {
        this.observeHeaderHeight();
        if (!this.mobileNar) this.scheduleNavFitCheck();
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
    measureDesktopNav(collapsed) {
      const header = document.getElementById('header');
      const menu = header && header.querySelector('.hoj-navbar__menu');
      if (!menu) return null;

      // Measure a hidden clone instead of toggling the live Element menu's
      // collapse class. Mutating the observed menu to measure it can trigger
      // ResizeObserver while the fit check is running and cause a collapse loop.
      const availableWidth = menu.getBoundingClientRect().width;
      if (!availableWidth) return null;
      const liveItems = Array.from(menu.children).filter((item) => {
        const style = window.getComputedStyle(item);
        return style.display !== 'none' && style.visibility !== 'hidden' && item.getBoundingClientRect().width > 0;
      });
      const navItems = liveItems.filter(
        el => el.classList.contains('el-menu-item') || el.classList.contains('el-submenu')
      );
      const navTops = navItems.map(el => el.getBoundingClientRect().top);
      const wrapped = navTops.length > 1 && Math.max(...navTops) - Math.min(...navTops) > 10;
      const measureMenu = menu.cloneNode(true);
      measureMenu.classList.toggle('el-menu--collapse', collapsed);
      measureMenu.setAttribute('aria-hidden', 'true');
      measureMenu.style.setProperty('position', 'absolute');
      measureMenu.style.setProperty('left', '-10000px');
      measureMenu.style.setProperty('top', '0');
      measureMenu.style.setProperty('visibility', 'hidden');
      measureMenu.style.setProperty('pointer-events', 'none');
      measureMenu.style.setProperty('display', 'inline-flex', 'important');
      measureMenu.style.setProperty('flex-wrap', 'nowrap', 'important');
      measureMenu.style.setProperty('white-space', 'nowrap', 'important');
      measureMenu.style.setProperty('width', 'max-content', 'important');
      measureMenu.style.setProperty('min-width', 'max-content', 'important');
      measureMenu.style.setProperty('max-width', 'none', 'important');
      measureMenu.style.setProperty('box-sizing', 'border-box');
      Array.from(measureMenu.children).forEach((item) => {
        item.style.setProperty('flex', '0 0 auto', 'important');
        item.style.setProperty('white-space', 'nowrap', 'important');
      });
      header.appendChild(measureMenu);

      let requiredWidth = 0;
      try {
        const visibleItems = Array.from(measureMenu.children).filter((item) => {
          const style = window.getComputedStyle(item);
          return style.display !== 'none' && style.visibility !== 'hidden' && item.getBoundingClientRect().width > 0;
        });
        const menuStyle = window.getComputedStyle(measureMenu);
        const itemWidths = visibleItems.reduce((width, item) => {
          const style = window.getComputedStyle(item);
          return width + item.getBoundingClientRect().width +
            (parseFloat(style.marginLeft) || 0) + (parseFloat(style.marginRight) || 0);
        }, 0);
        const gap = parseFloat(menuStyle.columnGap || menuStyle.gap) || 0;
        const horizontalPadding = (parseFloat(menuStyle.paddingLeft) || 0) + (parseFloat(menuStyle.paddingRight) || 0);
        const summedWidth = itemWidths + Math.max(0, visibleItems.length - 1) * gap + horizontalPadding;
        const intrinsicWidth = measureMenu.getBoundingClientRect().width;
        requiredWidth = Math.max(summedWidth, measureMenu.scrollWidth, intrinsicWidth);
      } finally {
        header.removeChild(measureMenu);
      }
      return { requiredWidth: Math.ceil(requiredWidth), availableWidth, wrapped };
    },
    checkDesktopNavFit() {
      if (this._isNavBarDestroying || this.mobileNar) return;
      if (!this.navbarAutoFitEnabled) {
        if (this.isMenuCollapsed) this.setMenuCollapsed(false);
        return;
      }
      const normalMetrics = this.measureDesktopNav(false);
      if (!normalMetrics) return;
      this._desktopNavRequiredWidth = normalMetrics.requiredWidth;

      if (this.navbarAutoFitMode === 'collapse') {
        this.setMenuCollapsed(true);
      } else if (this.navbarAutoFitMode === 'mobile') {
        this.setMenuCollapsed(false);
        if (normalMetrics.wrapped || normalMetrics.requiredWidth + NAVBAR_COLLAPSE_BUFFER > normalMetrics.availableWidth) {
          this.setMobileNavMode(true);
        }
      } else if (normalMetrics.wrapped) {
        // A real two-row layout is already a visible overflow state; collapse immediately.
        this.setMenuCollapsed(true);
      } else if (this.isMenuCollapsed) {
        // Use separate collapse/expand thresholds to prevent threshold chatter.
        if (normalMetrics.requiredWidth + NAVBAR_EXPAND_BUFFER <= normalMetrics.availableWidth) {
          this.setMenuCollapsed(false);
        }
      } else if (normalMetrics.requiredWidth + NAVBAR_COLLAPSE_BUFFER > normalMetrics.availableWidth) {
        this.setMenuCollapsed(true);
      }
    },
    refreshPageRepairSettings() {
      const config = getPageRepairConfig(getSelectedOj());
      this.navbarAutoFitEnabled = config.navbarAutoFit;
      this.navbarAutoFitMode = config.navbarLayoutMode;
      if (!this.navbarAutoFitEnabled) this._desktopNavRequiredWidth = 0;
      this.$nextTick(this.page_width);
    },
    refreshNavbarTheme(event) {
      const eventTheme = event && event.detail && event.detail.theme;
      this.navbarDarkMode = eventTheme
        ? eventTheme === 'dark'
        : typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme') === 'dark';
    },
    handleSmartHojStylesChanged() {
      if (!this.navbarAutoFitEnabled) return;
      this._desktopNavRequiredWidth = 0;
      this.$nextTick(this.page_width);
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
    handlePageVisibilityChange() {
      if (document.visibilityState === 'visible') this.pollJudgeNotifications();
    },
    async pollJudgeNotifications() {
      if (this._isNavBarDestroying || this._judgeNotificationPolling) return;
      const origin = getSelectedOj();
      const settings = getNotificationSettings(origin);
      const systemNotificationReady = settings.systemNotifications &&
        typeof window !== 'undefined' && 'Notification' in window &&
        window.Notification.permission === 'granted';
      const canPollInBackground = systemNotificationReady && settings.keepActive;
      const growthNotificationsEnabled = settings.growthNotification &&
        isOjSpecialFeatureEnabled(origin, 'badgeDisplay');
      const hasNotificationFeatureEnabled = settings.judgeResult || growthNotificationsEnabled;
      if (!hasNotificationFeatureEnabled || (document.visibilityState !== 'visible' && !canPollInBackground)) return;
      const queue = getJudgeNotificationQueue(origin);
      if (!queue.length) return;

      this._judgeNotificationPolling = true;
      try {
        for (const entry of queue) {
          if ((document.visibilityState !== 'visible' && !canPollInBackground) || this._isNavBarDestroying || getSelectedOj() !== origin) break;
          if (entry.awaitingResult) continue;
          if (entry.createdAt && Date.now() - entry.createdAt > 7 * 24 * 60 * 60 * 1000) {
            if (entry.submitId) removeJudgeNotification(origin, entry.submitId);
            else removePendingJudgeNotification(origin, entry.clientId);
            continue;
          }
          if (!entry.submitId) continue;
          try {
            const response = await api.getSubmission(entry.submitId);
            const submission = response && response.data && response.data.data && response.data.data.submission;
            if (!submission || submission.status === undefined || submission.status === null) continue;
            const status = submission.status;
            const numericStatus = Number(status);
            const statusCode = Number.isFinite(numericStatus) ? numericStatus : status;
            const pendingStatuses = [
              JUDGE_STATUS_RESERVE.Pending,
              JUDGE_STATUS_RESERVE.Compiling,
              JUDGE_STATUS_RESERVE.Judging,
              JUDGE_STATUS_RESERVE.Submitting,
              'Pending', 'Compiling', 'Judging', 'Submitting'
            ];
            if (pendingStatuses.includes(statusCode)) continue;

            const accepted = statusCode === JUDGE_STATUS_RESERVE.ac || statusCode === 'ac' || statusCode === 'Accepted';
            let growthFeedback = null;
            if (accepted && growthNotificationsEnabled) {
              try {
                const feedbackResponse = await api.getGrowthFeedback(entry.submitId);
                const feedbackBody = feedbackResponse && feedbackResponse.data;
                const feedbackData = feedbackBody && feedbackBody.data ? feedbackBody.data : feedbackBody;
                if (feedbackData && feedbackData.state === 'READY') growthFeedback = feedbackData;
              } catch (error) {
                // Judge result notification can still be delivered if growth feedback is unavailable.
              }
            }

            // A resubmit can replace this queue entry while either request is in
            // flight. Ignore the old snapshot instead of notifying for an old cycle.
            const currentEntry = getJudgeNotificationQueue(origin)
              .find(item => String(item.submitId) === String(entry.submitId));
            if (!currentEntry || currentEntry.awaitingResult || currentEntry.cycleId !== entry.cycleId) continue;
            if (!await claimJudgeNotificationOnce(origin, entry.submitId, entry.cycleId)) continue;

            const href = entry.href || `/submission-detail/${encodeURIComponent(entry.submitId)}`;
            if (settings.judgeResult) {
              const statusInfo = JUDGE_STATUS[String(statusCode)];
              const statusText = statusInfo ? statusInfo.short : String(statusCode);
              const title = this.$t(accepted ? 'm.Notification_JudgeAcceptedTitle' : 'm.Notification_JudgeFailedTitle');
              const resultMessage = this.$t('m.Notification_JudgeResultMessage', {
                problemId: entry.problemId || this.$t('m.Notification_UnknownProblem'),
                status: statusText
              });
              const congratulations = accepted ? this.$t('m.Notification_Congratulations') : '';
              let sentToSystem = false;
              if (systemNotificationReady) {
                try {
                  const notification = new window.Notification(title, {
                    body: `${congratulations}${congratulations ? ' ' : ''}${resultMessage} (${this.$t('m.Notification_OpenJudgeDetails', { submitId: entry.submitId })})`,
                    tag: `hoj-judge-result-${entry.submitId}`
                  });
                  notification.onclick = () => {
                    window.focus();
                    this.$router.push(href).catch(() => {});
                    notification.close();
                  };
                  sentToSystem = true;
                } catch (error) {}
              }
              if (!sentToSystem) {
                const messageParts = [];
                if (accepted) messageParts.push(this.$createElement('strong', congratulations));
                messageParts.push(this.$createElement('span', resultMessage));
                messageParts.push(this.$createElement('a', {
                  attrs: { href },
                  on: {
                    click: (event) => {
                      event.preventDefault();
                      this.$router.push(href).catch(() => {});
                    }
                  },
                  style: { display: 'block', marginTop: '4px' }
                }, this.$t('m.Notification_OpenJudgeDetails', { submitId: entry.submitId })));
                this.$notify[accepted ? 'success' : 'error']({
                  title,
                  message: this.$createElement('div', messageParts),
                  position: 'bottom-right',
                  duration: 8000
                });
              }
            }
            if (growthFeedback) this.notifyGrowthFeedback(growthFeedback, entry, href, systemNotificationReady);
          } catch (error) {
            // Keep the queued submission and retry while this page remains active.
          }
        }
      } finally {
        this._judgeNotificationPolling = false;
      }
    },
    notifyGrowthFeedback(feedback, entry, href, systemNotificationReady) {
      if (!feedback || feedback.state !== 'READY') return;
      const messages = [];
      const badges = Array.isArray(feedback.badges) ? feedback.badges.filter(Boolean) : [];
      if (badges.length) {
        const badgeNames = badges.map(code => {
          const key = `m.Growth_Badge_${code}`;
          return this.$te(key) ? this.$t(key) : String(code);
        });
        messages.push(this.$t('m.Notification_GrowthBadges', { badges: badgeNames.join(', ') }));
      }
      const levelUp = Number(feedback.levelUp);
      const firstXp = Number(feedback.firstXp);
      const dailyXp = Number(feedback.dailyXp);
      if (Number.isFinite(levelUp) && levelUp !== 0) {
        messages.push(this.$t('m.Notification_GrowthLevelUp', { count: levelUp }));
      }
      if (Number.isFinite(firstXp) && firstXp !== 0) {
        messages.push(this.$t('m.Notification_GrowthFirstXp', { count: firstXp }));
      }
      if (Number.isFinite(dailyXp) && dailyXp !== 0) {
        messages.push(this.$t('m.Notification_GrowthDailyXp', { count: dailyXp }));
      }
      if (!messages.length) return;

      const title = this.$t('m.Notification_GrowthTitle');
      const detailLink = this.$t('m.Notification_OpenJudgeDetails', { submitId: entry.submitId });
      if (systemNotificationReady) {
        try {
          const notification = new window.Notification(title, {
            body: `${messages.join('\n')}\n${detailLink}`,
            tag: `hoj-growth-feedback-${entry.submitId}`
          });
          notification.onclick = () => {
            window.focus();
            this.$router.push(href).catch(() => {});
            notification.close();
          };
          return;
        } catch (error) {}
      }

      const content = messages.map((message, index) => this.$createElement('div', {
        key: `growth-message-${index}`,
        style: { marginBottom: index === messages.length - 1 ? '6px' : '3px' }
      }, message));
      content.push(this.$createElement('a', {
        attrs: { href },
        on: {
          click: (event) => {
            event.preventDefault();
            this.$router.push(href).catch(() => {});
          }
        }
      }, detailLink));
      this.$notify.info({
        title,
        message: this.$createElement('div', content),
        position: 'bottom-right',
        duration: 10000
      });
    },
    startUnreadMessagePolling(runImmediately) {
      clearInterval(this.msgTimer);
      this.msgTimer = null;
      if (!this.isAuthenticated) return;
      if (runImmediately) this.getUnreadMsgCount();
      const settings = getNotificationSettings(getSelectedOj());
      const interval = settings.hideUnreadMessages
        ? 120 * 1000
        : settings.unreadFrequencySeconds * 1000;
      this.msgTimer = setInterval(this.getUnreadMsgCount, interval);
    },
    refreshNotificationSettings() {
      this.startUnreadMessagePolling(false);
      this.pollJudgeNotifications();
    },
    notifyUnreadMessages(message) {
      const settings = getNotificationSettings(getSelectedOj());
      if (settings.hideUnreadMessages) return;
      if (settings.systemNotifications && typeof window !== 'undefined' &&
        'Notification' in window && window.Notification.permission === 'granted') {
        try {
          const notification = new window.Notification(this.$t('m.Unread_Message_Title'), {
            body: message,
            tag: 'hoj-unread-messages'
          });
          notification.onclick = () => {
            window.focus();
            window.open('/message/discuss', '_blank');
            notification.close();
          };
          return;
        } catch (error) {}
      }
      this.$notify.info({
        title: this.$t('m.Unread_Message_Title'),
        message,
        position: 'bottom-right',
        duration: 5000
      });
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
          this.notifyUnreadMessages(this.$t('m.Unread_Message_Notice', {
            username: this.userInfo.username,
            count: sumMsg
          }));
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
      this.startUnreadMessagePolling(true);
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
  max-width: 100vw;
  box-sizing: border-box;
  z-index: 2000;
}
.navbar-tooltip-trigger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.hoj-navbar__menu.el-menu--collapse > .el-menu-item .navbar-tooltip-trigger {
  display: inline-flex !important;
  width: 24px !important;
  height: auto !important;
  overflow: visible !important;
  visibility: visible !important;
}
.hoj-navbar__menu {
  /* Smart HOJ applies 7% side margins to horizontal menus. Let the block
     width account for those margins instead of overflowing the viewport. */
  width: auto !important;
  max-width: 100% !important;
  min-width: 0;
  box-sizing: border-box;
}
.hoj-navbar__menu.el-menu--collapse {
  width: auto !important;
}
.hoj-navbar__menu.el-menu--collapse > .el-menu-item,
.hoj-navbar__menu.el-menu--collapse > .el-submenu {
  width: 56px;
  min-width: 56px;
  padding: 0 !important;
  text-align: center;
}
.hoj-navbar__menu.el-menu--collapse > .el-submenu > .el-submenu__title {
  padding: 0 !important;
  text-align: center;
}
.hoj-navbar__menu.el-menu--collapse > .el-menu-item .navbar-menu-label,
.hoj-navbar__menu.el-menu--collapse > .el-submenu > .el-submenu__title .navbar-menu-label {
  height: 0;
  width: 0;
  overflow: hidden;
  visibility: hidden;
  display: inline-block;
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
r !important;
}
</style>
