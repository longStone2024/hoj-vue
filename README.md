# hoj-vue-pc

## Development Environment Requirements

We recommend using Node.js version 14.21.3.

If you wish to not disrupt your existing development environment, you can download precompiled binaries of Node.js and temporarily modify your environment variables to use this version.

[Download Precompiled Binaries](https://nodejs.org/en/download/prebuilt-binaries)

## HOJ UI Design Guide (Required)

All new and modified HOJ screens must follow the existing Element UI patterns in `src/views/oj/Home.vue`, `src/views/oj/problem/ProblemFavorites.vue`, `src/views/oj/status/SubmissionList.vue`, and the admin list pages. Treat these rules as acceptance criteria, not optional styling suggestions.

### Cards and headers

- Use `el-card` for page content and related feature panels. Keep page sections visually consistent with the surrounding OJ/admin pages; avoid introducing a separate visual system for one feature.
- Put the card title in `slot="header"`, use the existing `panel-title home-title` title treatment, and place related header actions on the same row. Keep title/icon and action spacing consistent across sibling cards.
- Use Element UI controls and the project's existing grid (`el-row` / `el-col`) for responsive layouts. On phones, cards and form controls must stack without horizontal overflow. Any navbar feature entry must be added to both desktop and mobile navigation in the same logical position.
- Menu-bar labels must be brief and easy to understand. Keep desktop and mobile labels synchronized. Every non-dropdown menu item must use an `el-icon`; dropdown menu items must not have icons.
- Let the original HOJ layout and Smart HOJ provide the page/container width. **Do not add custom `max-width`, fixed `width`, centered-width wrappers, or other CSS width constraints** unless the existing design for that exact component requires it. Keep responsive spacing inside the native page layout.
- Check foreground, card, input, editor, and hover states in both dark mode and Smart HOJ themes. Prefer existing theme variables and scoped Smart HOJ patterns; do not hard-code light-only surfaces or text colors.

### Buttons and actions

- **Every refresh action uses a primary small button** (`el-button--primary el-button--small`):

  ```vue
  <el-button
    type="primary"
    size="small"
    icon="el-icon-refresh"
    :loading="loading"
    @click="reload"
  >{{ $t('m.Refresh') }}</el-button>
  ```

- Do not render one card's refresh action as a text/icon-only button while its sibling card uses a filled button. Sibling actions must share type, size, icon placement, loading behavior, and localized label.
- Use Element UI buttons for actions, meaningful icons, disabled/loading states, and confirmation for destructive operations.
- **Never use `el-message`, `this.$message`, `this.$notify`, or any direct Element message API.** Use only `myMessage` from `@/common/message` for locally generated feedback.
- API responses with a non-200 application status are already reported by HOJ's shared API response interceptor. Do not add duplicate error messages in component handlers. For a successful (200) action that needs confirmation, explicitly call `myMessage.success(...)` once.
- Binary download requests are deferred by the shared interceptor so the caller can process the file. If such a response is an error JSON blob, decode it and show one `myMessage` error; never show a second notification for the same response.

### Forms, editors, and data panels

- Use `el-form` / `el-form-item` for forms, labels and validation; use the established responsive grid and keep fields readable at mobile widths.
- For editable source code, use the existing `CodeMirror` wrapper when its built-in language selector and editor controls are needed. Pass the allowed language list and synchronize its `changeLang` event with the form's language field. Use `MonacoEditor` only when the relevant setting selects Monaco.
- For read-only code, do **not** mount the full editable `CodeMirror` wrapper (its language/toolbars are inappropriate for a viewer). Use the project's compact `Highlight` viewer or a read-only Monaco editor when configured.
- Use existing table and pagination components/patterns (`vxe-table`, `.panel-options`) rather than inventing parallel table styling. Keep empty, loading, error, and success states explicit and localized.

### Localization and review checklist

- All user-visible copy, including button labels, confirmations, empty states, and errors, must use `m.*` i18n and be present in `en-US`, `zh-CN`, `zh-TW`, `ja-JP`, and `ko-KR`.
- Before finishing a UI change, verify: card/header consistency; refresh buttons use the required primary-small style everywhere; desktop **and mobile** navigation are present and ordered; editors match edit/view intent; responsive, dark, and Smart HOJ layouts remain legible; `git diff --check` and production build pass.

## Project setup
```
npm install
```

### Compiles and hot-reloads for development
```
npm run serve
```

### Compiles and minifies for production
```
npm run build
```

### Customize configuration
See [Configuration Reference](https://cli.vuejs.org/config/).
