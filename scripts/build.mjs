// Node 18+. All paths are relative to this script.
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const path = name => new URL('../' + name, import.meta.url)
const read = name => readFileSync(path(name), 'utf8')
const check = process.argv.includes('--check')
const { variants } = JSON.parse(read('palette.json'))
const keys = read('scripts/keys.txt').trimEnd().split('\n').filter(k => !k.startsWith('#'))
const official = new Set(keys)
assert.equal(keys.length, 863)
assert.equal(official.size, keys.length)

const alpha = (color, byte) => '#' + byte + color.slice(1)
const rgb = color => color.slice(-6).match(/../g).map(h => parseInt(h, 16))
function over(top, bottom) {
  if (top.length === 7) return top
  const a = parseInt(top.slice(1, 3), 16) / 255
  const back = rgb(bottom)
  return '#' + rgb(top).map((v, i) =>
    Math.round(v * a + back[i] * (1 - a)).toString(16).padStart(2, '0')).join('').toUpperCase()
}

const contrast = (a, b) => {
  const [low, high] = [a, b].map(luminance).sort((x, y) => x - y)
  return (high + 0.05) / (low + 0.05)
}

function design(id) {
  const { colors: c, ansi } = variants[id]
  const dark = variants[id].appearance === 'dark'
  // Surfaces that stay dark in every theme take the dark variant's own colours, and Nótt's under Dagr.
  const n = dark ? c : variants.nott.colors
  const d = variants.dagr.colors
  const fill = c['core-fill']
  const outOverlay = alpha(dark ? c.night : c.base, '20')
  const colors = {
    ...c, offset: '-1', zero: '0', clear: alpha(n.night, '00'),
    sub: c.fg2, icon: c.comment, field: dark ? c.raised : c.night,
    // Android writes the muted count in the same white as the regular one, so the muted badge
    // needs a fill that holds white: Muted on Nótt (5.5:1), Comment on Dagr (5.6:1).
    mutedBadge: dark ? c.muted : c.comment,
    // The off track of a switch holds a white thumb: Comment where white holds 3:1 on it, else Muted.
    track: contrast(d.base, c.comment) >= 3 ? c.comment : c.muted,
    // Rose as text is Core where Core holds 4.5:1 on Base (Nótt), else the Rose accent (Rökkr).
    white: d.base, fill, accent: dark ? (contrast(c.core, c.base) >= 4.5 ? c.core : c.rose) : fill,
    // A rose mark that also sits on Selection (your own messages, the selected chat): Core where it
    // holds 3:1 there, else the Rose accent; Core fill on Dagr.
    outCore: dark ? (contrast(c.core, c.selection) >= 3 ? c.core : c.rose) : fill,
    pressed: over(alpha(n.night, '14'), fill),
    hover: alpha(c.fg, '0F'), shadow: alpha(c.night, '0A'), fade: alpha(c.base, 'A3'),
    shade: alpha(c.night, '66'), cache: alpha(c.comment, '3F'),
    inOverlay: alpha(c.fg, '0A'), outOverlay, outPressed: over(outOverlay, c.selection),
    highlight: alpha(c.fg, '29'), linkPress: alpha(c.selection, '80'),
    dangerText: c['danger-text'], good: c['success-text'], dangerFill: d.danger,
    draft: dark ? c.danger : over(alpha(c.fg, '30'), c.danger), secret: dark ? c.success : ansi[10],
    successIcon: dark ? c.success : c['success-text'],
    outSuccess: dark ? c.success : c['success-text'], outGreen: dark ? c.emerald : ansi[10],
    brightBlue: ansi[12], outBlue: dark ? c.blue : ansi[12], code: dark ? c.cyan : ansi[14],
    deepBlue: d.blue, deepRed: d.red, deepOrange: d.orange, deepViolet: d.violet,
    deepGreen: d.emerald, deepRose: d.rose, deepCyan: d.cyan, deepGray: d.comment,
    darkBase: n.base, darkRaised: n.raised, darkSelection: n.selection, darkNight: n.night,
    darkText: n.fg, darkSub: n.fg2, darkIcon: n.comment, darkDanger: n.danger,
    darkSuccess: n.success, darkRose: n.rose, darkHover: alpha(n.fg, '0E'),
    // Labels on photos sit on Night at 70 %, so white keeps 4.5:1 even over a white picture.
    mediaTime: alpha(n.night, 'B3'), photo: alpha(n.night, 'B3'),
    photoPressed: alpha(n.night, 'CC'), hint: alpha(n.base, 'E2'), undo: alpha(n.base, 'EA'),
    sound: alpha(n.raised, '7D'), soundActive: alpha(fill, '7D'), soundScroll: alpha(fill, '82'),
    leave: alpha(d.danger, '7D'), leaveScroll: alpha(d.danger, '82'),
    darkSelectionScroll: alpha(n.selection, '82'), admin: alpha(n.selection, '7F'),
    adminOff: alpha(n.base, '33')
  }

  // The glyph on such a mark: white where white holds 3:1 on it, else Base.
  colors.outCoreIcon = contrast(colors.white, colors.outCore) >= 3 ? colors.white : c.base

  const theme = {}
  function set(role, names) {
    assert(Object.hasOwn(colors, role), role)
    for (const key of names.trim().split(/\s+/)) {
      assert(official.has(key) && !Object.hasOwn(theme, key), key)
      const value = colors[role]
      theme[key] = value.length === 7 ? alpha(value, 'FF') : value
    }
  }

  // Dialogs
  set('offset', `wallpaperFileOffset`)
  set('base', `dialogBackground dialogTopBackground`)
  set('night', `dialogBackgroundGray dialog_inlineProgressBackground`)
  set('fg', `dialogTextBlack dialogSearchText`)
  set('blue', `dialogTextLink`)
  set('linkPress', `dialogLinkSelection`)
  set('accent', `dialogTextBlue dialogTextBlue2 dialogTextBlue4 dialogButton`)
  set('sub', `dialogTextGray dialogTextGray2 dialogTextGray3 dialogTextGray4 dialogTextHint
    dialogSearchHint dialogEmptyText`)
  set('icon', `dialogInputField dialogCheckboxSquareUnchecked dialogCheckboxSquareDisabled
    dialogRadioBackground dialogIcon dialog_inlineProgress bot_loadingIcon
    dialogSearchIcon dialogEmptyImage`)
  set('focus', `dialogInputFieldActivated`)
  set('core', `dialogCheckboxSquareBackground dialogRoundCheckBox dialogRadioBackgroundChecked
    dialogLineProgress`)
  set('white', `dialogCheckboxSquareCheck dialogRoundCheckBoxCheck dialogFloatingIcon`)
  set('clear', `dialogScrollGlow`)
  set('line', `dialogLineProgressBackground dialogGrayLine`)
  set('hover', `dialogButtonSelector`)
  set('field', `dialogSearchBackground`)
  set('fill', `gift_ribbon dialogFloatingButton dialogReactionMentionBackground`)
  set('dangerFill', `gift_ribbon_soldout dialogSwipeRemove`)
  set('pressed', `dialogFloatingButtonPressed`)
  set('shadow', `dialogShadowLine`)

  // Settings and controls
  set('base', `windowBackgroundWhite windowBackgroundUnchecked`)
  set('fill', `windowBackgroundChecked fastScrollActive`)
  set('white', `windowBackgroundCheckText switchTrackBlueThumb switchTrackBlueThumbChecked
    checkboxSquareCheck checkboxCheck fastScrollText`)
  set('track', `switchTrack switchTrackBlue switch2Track`)
  set('core', `progressCircle windowBackgroundWhiteBlueIcon switchTrackChecked switchTrackBlueChecked
    switch2TrackChecked checkboxSquareBackground radioBackgroundChecked checkbox`)
  set('hover', `listSelectorSDK21 switchTrackBlueSelector switchTrackBlueSelectorChecked`)
  set('icon', `windowBackgroundWhiteInputField pollCreateIcons windowBackgroundWhiteGrayIcon
    checkboxSquareUnchecked checkboxSquareDisabled
    radioBackground checkboxDisabled fastScrollInactive`)
  set('focus', `windowBackgroundWhiteInputFieldActivated`)
  set('night', `wallet_comment windowBackgroundGray graySection`)
  set('line', `wallet_out_commentBorder divider`)
  set('good', `wallet_inputCurrency windowBackgroundWhiteGreenText windowBackgroundWhiteGreenText2`)
  set('accent', `windowBackgroundWhiteBlueText windowBackgroundWhiteBlueText2
    windowBackgroundWhiteBlueText3 windowBackgroundWhiteBlueText4
    windowBackgroundWhiteBlueText5 windowBackgroundWhiteBlueText6
    windowBackgroundWhiteBlueText7 windowBackgroundWhiteBlueButton
    windowBackgroundWhiteValueText windowBackgroundWhiteBlueHeader`)
  set('sub', `windowBackgroundWhiteGrayText windowBackgroundWhiteGrayText2
    windowBackgroundWhiteGrayText3 windowBackgroundWhiteGrayText4
    windowBackgroundWhiteGrayText5 windowBackgroundWhiteGrayText6
    windowBackgroundWhiteGrayText7 windowBackgroundWhiteGrayText8
    windowBackgroundWhiteHintText emptyListPlaceholder key_graySectionText`)
  set('fg', `windowBackgroundWhiteBlackText`)
  set('blue', `windowBackgroundWhiteLinkText`)
  set('linkPress', `windowBackgroundWhiteLinkSelection`)
  set('shadow', `windowBackgroundGrayShadow`)
  set('dangerText', `text_RedRegular text_RedBold`)
  set('dangerFill', `fill_RedNormal fill_RedDark`)

  // Playback and calls
  set('sub', `inappPlayerPerformer`)
  set('fg', `inappPlayerTitle`)
  set('base', `inappPlayerBackground`)
  set('core', `inappPlayerPlayPause contextProgressOuter1`)
  set('icon', `inappPlayerClose contextProgressOuter4`)
  set('darkBase', `returnToCallBackground`)
  set('darkRaised', `returnToCallMutedBackground`)
  set('darkText', `returnToCallText`)
  set('line', `contextProgressInner1 contextProgressInner2 contextProgressInner3 contextProgressInner4`)
  set('white', `contextProgressOuter2 contextProgressOuter3`)

  // Avatars and names
  set('white', `avatar_text`)
  set('deepBlue', `avatar_backgroundSaved avatar_background2Saved avatar_backgroundBlue
    avatar_background2Blue`)
  set('deepGray', `avatar_backgroundArchived avatar_backgroundArchivedHidden`)
  set('deepRed', `avatar_backgroundRed avatar_background2Red`)
  set('deepOrange', `avatar_backgroundOrange avatar_background2Orange`)
  set('deepViolet', `avatar_backgroundViolet avatar_background2Violet`)
  set('deepGreen', `avatar_backgroundGreen avatar_background2Green`)
  set('deepCyan', `avatar_backgroundCyan avatar_background2Cyan`)
  set('deepRose', `avatar_backgroundPink avatar_background2Pink`)
  set('base', `avatar_backgroundInProfileBlue avatar_backgroundActionBarBlue`)
  set('hover', `avatar_actionBarSelectorBlue`)
  set('icon', `avatar_actionBarIconBlue`)
  set('sub', `avatar_subtitleInProfileBlue`)
  set('red', `avatar_nameInMessageRed`)
  set('orange', `avatar_nameInMessageOrange`)
  set('violet', `avatar_nameInMessageViolet`)
  set('emerald', `avatar_nameInMessageGreen`)
  set('cyan', `avatar_nameInMessageCyan`)
  set('blue', `avatar_nameInMessageBlue`)
  set('brightBlue', `avatar_nameInMessagePink`)

  // Headers and articles
  set('base', `actionBarDefault actionBarActionModeDefault actionBarActionModeDefaultTop
    actionBarDefaultSubmenuBackground table_background chat_inTableBackground
    chat_inArticleCodeBackground actionBarDefaultArchived actionBarBrowser`)
  set('hover', `actionBarDefaultSelector actionBarWhiteSelector actionBarActionModeDefaultSelector
    actionBarTabSelector actionBarDefaultArchivedSelector`)
  set('icon', `actionBarDefaultIcon actionBarActionModeDefaultIcon actionBarDefaultSubmenuItemIcon
    chat_inArticleCodeScrollbar chat_outArticleCodeScrollbar chat_inArticleDetailsArrow
    chat_outArticleDetailsArrow actionBarDefaultArchivedIcon`)
  set('selection', `actionBarActionModeReaction chat_outTableBackground chat_outArticleCodeBackground`)
  set('fg', `actionBarActionModeReactionText actionBarDefaultTitle actionBarDefaultSearch
    actionBarDefaultSubmenuItem actionBarDefaultArchivedTitle
    actionBarDefaultArchivedSearch`)
  set('outCore', `actionBarActionModeReactionDot`)
  set('core', `actionBarTabLine`)
  set('sub', `actionBarDefaultSubtitle actionBarDefaultSearchPlaceholder actionBarTabUnactiveText
    actionBarDefaultSearchArchivedPlaceholder`)
  set('line', `actionBarDefaultSubmenuSeparator table_border chat_inTableBorder chat_outTableBorder
    chat_inDivider chat_outDivider chat_inArticleCodeScrollbarBackground
    chat_outArticleCodeScrollbarBackground chat_inArticleDetailsLine
    chat_outArticleDetailsLine`)
  set('accent', `actionBarTabActiveText`)

  // Conversation list
  set('success', `chats_onlineCircle`)
  set('fill', `chats_unreadCounter chats_archiveBackground chats_actionBackground
    chats_archivePullDownBackgroundActive chats_tabUnreadActiveBackground`)
  set('mutedBadge', `chats_unreadCounterMuted chats_tabUnreadUnactiveBackground`)
  set('icon', `chats_pinnedIcon chats_sentClock chats_muteIcon chats_menuItemIcon`)
  set('white', `chats_unreadCounterText chats_archiveIcon chats_archiveText chats_sentErrorIcon
    chats_mentionIcon chats_actionIcon`)
  set('fg', `chats_name chats_nameArchived chats_nameMessage chats_nameMessage_threeLines
    chats_menuItemText chats_menuName`)
  set('secret', `chats_secretName`)
  set('successIcon', `chats_secretIcon`)
  set('deepGray', `chats_archivePinBackground chats_archivePullDownBackground`)
  set('sub', `chats_message chats_messageArchived chats_message_threeLines chats_nameMessageArchived
    chats_nameMessageArchived_threeLines chats_attachMessage chats_actionMessage
    chats_date chats_date_bold chats_menuPhone chats_menuPhoneCats`)
  set('draft', `chats_draft`)
  set('raised', `chats_pinnedOverlay`)
  set('selection', `chats_tabletSelectedOverlay`)
  set('outCore', `chats_sentCheck chats_sentReadCheck chats_verifiedBackground`)
  set('core', `chats_menuItemCheck`)
  set('dangerFill', `chats_sentError`)
  set('shadow', `chats_menuTopShadow chats_menuTopShadowCats`)
  set('base', `chats_menuBackground chats_menuTopBackgroundCats chats_menuTopBackground`)
  set('pressed', `chats_actionPressedBackground`)

  // Attachments and polls
  set('white', `chat_attachCheckBoxCheck chat_attachIcon`)
  set('core', `chat_attachCheckBoxBackground`)
  set('raised', `chat_attachPhotoBackground`)
  set('accent', `chat_attachActiveTab`)
  set('sub', `chat_attachUnactiveTab chat_status`)
  set('icon', `chat_attachPermissionImage chat_attachEmptyImage`)
  set('danger', `chat_attachPermissionMark chat_inPollWrongAnswer chat_outPollWrongAnswer`)
  set('fg', `chat_attachPermissionText`)
  set('success', `chat_inPollCorrectAnswer chat_inDownCall`)
  set('outSuccess', `chat_outPollCorrectAnswer chat_outUpCall`)
  set('deepViolet', `chat_attachGalleryBackground`)
  set('deepRed', `chat_attachAudioBackground`)
  set('deepBlue', `chat_attachContactBackground`)
  set('blue', `chat_attachContactText`)
  set('deepGreen', `chat_attachLocationBackground`)
  set('deepOrange', `chat_attachPollBackground`)

  // Compact chat
  set('base', `chat_inBubble chat_compact_background chat_compact_fadeEdge chat_compact_actionBackground`)
  set('clear', `chat_compact_backgroundGradient chat_compact_glassOutline chat_compact_glassHairline
    chat_compact_inputGlassOutline chat_compact_buttonGlassOutline`)
  set('shadow', `chat_compact_glassShadow`)
  set('sub', `chat_compact_topicSeparatorText chat_compact_actionText chat_compact_pullingDownText
    chat_compact_topicEmptyText chat_compact_outTimeText chat_compact_outCheck
    chat_compact_inTimeText chat_compact_replyText chat_compact_inAudioDuration
    chat_compact_outSecondaryText`)
  set('fade', `chat_compact_fadeMiddle`)
  set('icon', `chat_compact_actionIcon chat_compact_sideButtonIcon chat_compact_inWaveformBackground
    chat_compact_outAccentLight`)
  set('fg', `chat_compact_botButtonText chat_compact_reactionText`)
  set('core', `chat_compact_progress chat_compact_inWaveform chat_compact_inTranscribeButton`)
  set('selection', `chat_compact_outBackground chat_compact_outReplyBackground`)
  set('outBlue', `chat_compact_outReplyLine chat_compact_outReplyText chat_compact_spokenWord
    chat_outSpokenWord chat_compact_outAccent`)
  set('outCore', `chat_compact_outTranscribeButton chat_compact_outAccentFill`)
  set('white', `chat_compact_reactionTextSelected`)
  set('line', `chat_compact_outAccentBorder`)
  set('raised', `chat_compact_reactionBackground`)
  set('fill', `chat_compact_reactionBackgroundSelected`)

  // Messages and delivery
  set('raised', `chat_inBubbleSelected chat_serviceBackgroundSelected`)
  set('inOverlay', `chat_inBubbleSelectedOverlay`)
  set('clear', `chat_inBubbleShadow chat_outBubbleShadow`)
  set('selection', `chat_outBubble`)
  set('zero', `chat_outBubbleGradient chat_outBubbleGradient2 chat_outBubbleGradient3
    chat_outBubbleGradientAnimated`)
  set('outOverlay', `chat_outBubbleGradientSelectedOverlay chat_outBubbleSelectedOverlay`)
  set('outPressed', `chat_outBubbleSelected`)
  set('fg', `chat_messageTextIn chat_messageTextOut`)
  set('blue', `chat_messageLinkIn chat_serviceLink chat_inQuote chat_inInstant chat_inInstantSelected`)
  set('outBlue', `chat_messageLinkOut chat_outQuote chat_outInstant chat_outInstantSelected`)
  set('sub', `chat_serviceText chat_outSentCheck chat_outSentCheckSelected chat_outSentCheckRead
    chat_outSentCheckReadSelected chat_outSentClock chat_outSentClockSelected
    chat_inSentClock chat_inSentClockSelected chat_outViews chat_outViewsSelected
    chat_inViews chat_inViewsSelected`)
  set('icon', `chat_serviceIcon chat_muteIcon chat_lockIcon chat_outMenu chat_outMenuSelected chat_inMenu
    chat_inMenuSelected`)
  set('base', `chat_serviceBackground`)
  set('hover', `chat_serviceBackgroundSelector`)
  set('darkText', `chat_mediaSentCheck chat_mediaSentClock chat_mediaViews chat_mediaMenu`)
  set('white', `chat_inMediaIcon chat_inMediaIconSelected
    chat_sentErrorIcon`)
  set('mediaTime', `chat_mediaTimeBackground`)
  set('dangerFill', `chat_sentError`)

  // Previews, replies and files
  set('selection', `chat_selectedBackground chat_outFileBackground`)
  set('darkText', `chat_previewDurationText chat_previewGameText chat_secretTimeText chat_mediaProgress
    chat_mediaTimeText chat_mediaInfoText`)
  set('blue', `chat_inPreviewInstantText chat_inForwardedNameText chat_inViaBotNameText
    chat_stickerViaBotNameText chat_inReplyLine chat_stickerReplyLine chat_inReplyNameText
    chat_stickerReplyNameText chat_inPreviewLine chat_inSiteNameText`)
  set('outBlue', `chat_outPreviewInstantText chat_outForwardedNameText chat_outViaBotNameText
    chat_outReplyLine chat_outReplyLine2 chat_outReplyNameText chat_outPreviewLine
    chat_outSiteNameText`)
  set('sub', `chat_stickerNameText chat_inReplyMediaMessageText chat_outReplyMediaMessageText
    chat_inReplyMediaMessageSelectedText chat_outReplyMediaMessageSelectedText
    chat_inContactPhoneText chat_inContactPhoneSelectedText chat_outContactPhoneText
    chat_outContactPhoneSelectedText chat_adminText chat_adminSelectedText
    chat_outAdminText chat_outAdminSelectedText chat_inTimeText chat_outTimeText
    chat_inTimeSelectedText chat_outTimeSelectedText chat_inAudioDurationText
    chat_outAudioDurationText chat_inAudioDurationSelectedText
    chat_outAudioDurationSelectedText chat_inFileInfoText chat_outFileInfoText
    chat_inFileInfoSelectedText chat_outFileInfoSelectedText chat_inVenueInfoText
    chat_outVenueInfoText chat_inVenueInfoSelectedText chat_outVenueInfoSelectedText`)
  set('fg', `chat_botButtonText chat_inReplyMessageText chat_outReplyMessageText
    chat_stickerReplyMessageText chat_inContactNameText chat_outContactNameText
    chat_inAudioPerfomerText chat_inAudioPerfomerSelectedText chat_outAudioPerfomerText
    chat_outAudioPerfomerSelectedText chat_inAudioTitleText chat_outAudioTitleText
    chat_inFileNameText chat_outFileNameText`)
  set('good', `chat_inPsaNameText`)
  set('outGreen', `chat_outPsaNameText`)
  set('white', `chat_inAudioProgress chat_inAudioSelectedProgress
    chat_inFileProgress
    chat_inFileProgressSelected`)
  set('icon', `chat_inAudioSeekbar chat_outAudioSeekbar chat_inAudioSeekbarSelected
    chat_outAudioSeekbarSelected chat_inVoiceSeekbar chat_outVoiceSeekbar
    chat_inVoiceSeekbarSelected chat_outVoiceSeekbarSelected`)
  set('cache', `chat_inAudioCacheSeekbar chat_outAudioCacheSeekbar`)
  set('core', `chat_inAudioSeekbarFill chat_inVoiceSeekbarFill`)
  set('outCore', `chat_outAudioSeekbarFill chat_outVoiceSeekbarFill`)
  set('raised', `chat_inFileBackground chat_inFileBackgroundSelected`)
  set('outPressed', `chat_outFileBackgroundSelected`)

  // Wallpaper and composer
  set('linkPress', `chat_linkSelectBackground`)
  set('selection', `chat_textSelectBackground`)
  set('outOverlay', `chat_outLinkSelectBackground`)
  set('night', `chat_wallpaper`)
  set('zero', `chat_wallpaper_gradient_to key_chat_wallpaper_gradient_to2 key_chat_wallpaper_gradient_to3
    chat_wallpaper_gradient_rotation`)
  set('base', `chat_messagePanelBackground key_chat_messagePanelVoiceLockBackground
    chat_topPanelBackground chat_stickersHintPanel chat_unreadMessagesStartBackground`)
  set('shadow', `chat_messagePanelShadow key_chat_messagePanelVoiceLockShadow`)
  set('fg', `chat_messagePanelText chat_searchPanelText`)
  set('sub', `chat_messagePanelHint chat_topPanelMessage chat_secretChatStatusText chat_fieldOverlayText
    chat_unreadMessagesStartText`)
  set('focus', `chat_messagePanelCursor`)
  set('icon', `chat_messagePanelIcons key_chat_messagePanelVoiceLock chat_topPanelClose
    chat_inLocationIcon chat_outLocationIcon chat_replyPanelIcons chat_replyPanelClose
    chat_searchPanelIcons chat_unreadMessagesStartArrowIcon chat_inlineResultIcon`)
  set('fill', `chat_messagePanelSend`)
  set('blue', `chat_topPanelLine chat_topPanelTitle chat_replyPanelName chat_replyPanelLine`)
  set('accent', `chat_addContact chat_botSwitchToInlineText`)
  set('core', `chat_inLoader chat_inLoaderSelected chat_inLoaderPhoto chat_inContactBackground`)
  set('outCore', `chat_outLoader chat_outLoaderSelected chat_outContactBackground`)
  set('photo', `chat_mediaLoaderPhoto`)
  set('photoPressed', `chat_mediaLoaderPhotoSelected`)
  set('darkText', `chat_mediaLoaderPhotoIcon chat_mediaLoaderPhotoIconSelected`)
  set('raised', `chat_inLocationBackground`)
  set('outCoreIcon', `chats_verifiedCheck chat_outMediaIcon chat_outMediaIconSelected
    chat_outAudioProgress chat_outAudioSelectedProgress chat_outFileProgress
    chat_outFileProgressSelected chat_outContactIcon chat_compact_outAccentIcon`)
  set('white', `chat_inContactIcon`)

  // Emoji and recording
  set('base', `chat_emojiPanelBackground chat_goDownButton`)
  set('field', `chat_emojiSearchBackground chat_recordedVoiceBackground`)
  set('icon', `chat_emojiSearchIcon chat_emojiPanelIcon chat_emojiBottomPanelIcon
    chat_emojiPanelBackspace chat_emojiPanelStickerSetNameIcon
    chat_recordedVoiceProgressInner chat_messagePanelCancelInlineBot`)
  set('shadow', `chat_emojiPanelShadowLine`)
  set('sub', `chat_emojiPanelEmptyText chat_emojiPanelStickerSetName chat_emojiPanelTrendingDescription`)
  set('core', `chat_emojiPanelIconSelected chat_emojiPanelStickerPackSelectorLine
    chat_emojiPanelNewTrending chat_recordedVoicePlayPause chat_recordedVoiceProgress`)
  set('raised', `chat_emojiPanelStickerPackSelector chat_botKeyboardButtonBackground
    chat_recordedVoiceDarkerBackground chat_inBubbleLocationPlaceholder`)
  set('fg', `chat_emojiPanelTrendingTitle chat_botKeyboardButtonText chat_recordTime`)
  set('blue', `chat_emojiPanelStickerSetNameHighlight`)
  set('selection', `chat_botKeyboardButtonBackgroundPressed chat_inTextSelectionHighlight
    chat_outBubbleLocationPlaceholder`)
  set('white', `chat_messagePanelVoicePressed chat_messagePanelVoiceDuration chat_goDownButtonCounter`)
  set('fill', `chat_messagePanelVoiceBackground chat_goDownButtonCounterBackground chat_editMediaButton`)
  set('danger', `chat_messagePanelVoiceDelete chat_recordedVoiceDot`)
  set('accent', `chat_recordVoiceCancel`)
  set('darkText', `chat_gifSaveHintText`)
  set('hint', `chat_gifSaveHintBackground`)
  set('highlight', `chat_outTextSelectionHighlight`)
  set('focus', `chat_TextSelectionCursor chat_outTextSelectionCursor`)

  // Message buttons
  set('raised', `chat_msgIvButtonDefaultIn chat_msgIvButtonSuccessInPressed
    chat_msgIvButtonDefaultInlineInPressed chat_msgIvButtonDefaultOut
    chat_msgIvButtonSuccessOutPressed chat_msgIvButtonDefaultInlineOutPressed`)
  set('selection', `chat_msgIvButtonDefaultInPressed chat_msgIvButtonDefaultOutPressed`)
  set('fg', `chat_msgIvButtonDefaultInText chat_msgIvButtonDefaultOutText`)
  set('fill', `chat_msgIvButtonPrimaryIn chat_msgIvButtonPrimaryOut`)
  set('pressed', `chat_msgIvButtonPrimaryInPressed chat_msgIvButtonPrimaryOutPressed`)
  set('white', `chat_msgIvButtonPrimaryInText chat_msgIvButtonPrimaryOutText`)
  set('base', `chat_msgIvButtonDangerIn chat_msgIvButtonDangerInPressed chat_msgIvButtonSuccessIn
    chat_msgIvButtonDefaultInlineIn chat_msgIvButtonDangerOut
    chat_msgIvButtonDangerOutPressed chat_msgIvButtonSuccessOut
    chat_msgIvButtonDefaultInlineOut`)
  set('dangerText', `chat_msgIvButtonDangerInText chat_msgIvButtonDangerOutText`)
  set('good', `chat_msgIvButtonSuccessInText chat_msgIvButtonSuccessOutText`)
  set('blue', `chat_msgIvButtonDefaultInlineInText chat_msgIvButtonDefaultInlineOutText`)

  // Voice chats
  set('darkHover', `voipgroup_listSelector voipgroup_actionBarItemsSelector`)
  set('darkBase', `voipgroup_inviteMembersBackground voipgroup_listViewBackgroundUnscrolled
    voipgroup_listViewBackground voipgroup_dialogBackground voipgroup_overlayGreen1
    voipgroup_overlayGreen2 voipgroup_overlayBlue1 voipgroup_overlayBlue2
    voipgroup_overlayAlertGradientUnmuted voipgroup_overlayAlertGradientUnmuted2`)
  set('darkNight', `voipgroup_actionBar voipgroup_actionBarUnscrolled`)
  set('darkText', `voipgroup_actionBarItems voipgroup_nameText voipgroup_searchText`)
  set('darkSub', `voipgroup_lastSeenTextUnscrolled voipgroup_lastSeenText voipgroup_listeningText
    voipgroup_searchPlaceholder voipgroup_windowBackgroundWhiteInputFieldActivated`)
  set('darkIcon', `voipgroup_mutedIconUnscrolled voipgroup_mutedIcon voipgroup_scrollUp
    voipgroup_windowBackgroundWhiteInputField`)
  set('darkSuccess', `voipgroup_speakingText`)
  set('darkDanger', `voipgroup_mutedByAdminIcon voipgroup_leaveCallMenu`)
  set('core', `voipgroup_checkMenu voipgroup_connectingProgress`)
  set('sound', `voipgroup_soundButton voipgroup_soundButton2`)
  set('soundActive', `voipgroup_soundButtonActive voipgroup_soundButtonActive2`)
  set('soundScroll', `voipgroup_soundButtonActiveScrolled voipgroup_soundButtonActive2Scrolled`)
  set('leave', `voipgroup_leaveButton`)
  set('leaveScroll', `voipgroup_leaveButtonScrolled`)
  set('deepGreen', `voipgroup_muteButton voipgroup_muteButton2 voipgroup_muteButton3`)
  set('fill', `voipgroup_unmuteButton voipgroup_unmuteButton2`)
  set('darkRaised', `voipgroup_disabledButton voipgroup_searchBackground voipgroup_topPanelGreen1
    voipgroup_topPanelGreen2 voipgroup_topPanelBlue1 voipgroup_topPanelBlue2
    voipgroup_topPanelGray voipgroup_overlayAlertMutedByAdmin
    voipgroup_overlayAlertMutedByAdmin2`)
  set('darkSelection', `voipgroup_rtmpButton voipgroup_disabledButtonActive voipgroup_overlayAlertGradientMuted
    voipgroup_overlayAlertGradientMuted2`)
  set('darkSelectionScroll', `voipgroup_disabledButtonActiveScrolled`)
  set('dangerFill', `voipgroup_mutedByAdminGradient voipgroup_mutedByAdminGradient2
    voipgroup_mutedByAdminGradient3`)
  set('admin', `voipgroup_mutedByAdminMuteButton`)
  set('adminOff', `voipgroup_mutedByAdminMuteButtonDisabled`)

  // Accounts, stickers and contacts
  set('fill', `passport_authorizeBackground featuredStickers_addButton featuredStickers_addButton2
    featuredStickers_unread contacts_inviteBackground picker_badge`)
  set('pressed', `passport_authorizeBackgroundSelected featuredStickers_addButtonPressed`)
  set('white', `passport_authorizeText profile_verifiedCheck featuredStickers_buttonProgress
    featuredStickers_buttonText contacts_inviteText picker_badgeText`)
  set('warning', `profile_creatorIcon`)
  set('sub', `chat_tagAdmin chat_tagCreator profile_status profile_tabText
    sharedMedia_linkPlaceholderText groupcreate_hintText groupcreate_sectionText
    picker_disabledButton`)
  set('fg', `profile_title buttonNeutralText groupcreate_spanText`)
  set('icon', `profile_actionIcon stickers_menu groupcreate_spanDelete`)
  set('base', `profile_actionBackground`)
  set('raised', `profile_actionPressedBackground sharedMedia_photoPlaceholder buttonNeutral`)
  set('core', `profile_verifiedBackground profile_tabSelectedLine sharedMedia_startStopLoadIcon
    changephoneinfo_image2 login_progressOuter`)
  set('accent', `profile_tabSelectedText featuredStickers_removeButtonText picker_enabledButton`)
  set('hover', `profile_tabSelector stickers_menuSelector`)
  set('field', `sharedMedia_linkPlaceholder`)
  set('success', `featuredStickers_addedIcon`)
  set('focus', `groupcreate_cursor`)
  set('shadow', `groupcreate_sectionShadow`)
  set('selection', `groupcreate_spanBackground`)
  set('line', `login_progressInner`)

  // Location, files and audio
  set('fill', `location_sendLocationBackground`)
  set('white', `location_sendLocationIcon location_sendLiveLocationIcon files_folderIcon files_iconText`)
  set('accent', `location_sendLocationText`)
  set('deepGreen', `location_sendLiveLocationBackground`)
  set('good', `location_sendLiveLocationText`)
  set('core', `location_liveLocationProgress location_actionActiveIcon dialog_liveLocationProgress
    player_progress player_buttonActive`)
  set('deepBlue', `location_placeLocationBackground files_folderIconBackground`)
  set('icon', `location_actionIcon sessions_devicesImage key_sheet_scrollUp key_sheet_other
    player_actionBarItems player_progressBackground player_button`)
  set('base', `location_actionBackground player_background`)
  set('raised', `location_actionPressedBackground`)
  set('success', `calls_callReceivedGreenIcon`)
  set('danger', `calls_callReceivedRedIcon`)
  set('undo', `undo_background`)
  set('darkRose', `undo_cancelColor`)
  set('darkText', `undo_infoColor`)
  set('hover', `player_actionBarSelector`)
  set('fg', `player_actionBarTitle`)
  set('sub', `player_actionBarSubtitle player_time`)
  set('cache', `key_player_progressCachedBackground`)

  // Charts
  set('sub', `statisticChartSignature statisticChartSignatureAlpha`)
  set('line', `statisticChartHintLine statisticChartLineEmpty`)
  set('icon', `statisticChartActiveLine statisticChartActivePickerChart statisticChartChevronColor`)
  set('shade', `statisticChartInactivePickerChart`)
  set('hover', `statisticChartRipple`)
  set('accent', `statisticChartBackZoomColor`)
  set('blue', `statisticChartLine_blue color_blue`)
  set('emerald', `statisticChartLine_green statisticChartLine_lightgreen color_green color_lightgreen`)
  set('red', `statisticChartLine_red color_red`)
  set('yellow', `statisticChartLine_golden color_yellow`)
  set('brightBlue', `statisticChartLine_lightblue statisticChartLine_indigo color_lightblue`)
  set('orange', `statisticChartLine_orange color_orange`)
  set('violet', `statisticChartLine_purple color_purple`)
  set('cyan', `statisticChartLine_cyan color_cyan`)

  // Reactions, subscriptions, stories, code and glass
  set('fill', `chat_outReactionButtonBackground chat_inReactionButtonBackground topics_unreadCounter
    botKeyboard_button_primary telegram_color`)
  set('outBlue', `chat_outReactionButtonText`)
  set('blue', `chat_inReactionButtonText`)
  set('white', `chat_inReactionButtonTextSelected chat_outReactionButtonTextSelected`)
  set('selection', `chat_reactionServiceButtonBackgroundSelected chat_outCodeBackground`)
  set('fg', `chat_reactionServiceButtonTextSelected share_linkText glass_defaultText
    telegram_color_dialogsLogo`)
  set('deepViolet', `premiumGradient0 premiumGradient1 premiumGradient2 premiumGradient3 premiumGradient4
    premiumGradientBottomSheet1 premiumGradientBottomSheet2 premiumGradientBottomSheet3`)
  set('base', `premiumGradientBackground1 premiumGradientBackground2 premiumGradientBackground3
    premiumGradientBackground4 premiumGradientBackgroundOverlay chat_inCodeBackground
    iv_background glass_targetMainTabs glass_targetMainTopPanel`)
  set('warning', `premiumStartSmallStarsColor premiumStarGradient1 premiumStarGradient2 premiumCoinGradient1
    premiumCoinGradient2 premiumStartSmallStarsColor2`)
  set('mutedBadge', `topics_unreadCounterMuted`)
  set('icon', `share_icon glass_defaultIcon`)
  set('core', `stories_circle1 stories_circle2 stories_circle_dialog1 stories_circle_dialog2
    stories_circle_live1 stories_circle_live2 iv_ab_progress glass_tabSelected`)
  set('success', `stories_circle_closeFriends1 stories_circle_closeFriends2`)
  set('code', `code_keyword code_operator code_constant code_string code_number code_function`)
  set('sub', `code_comment dialogGiftsTabText glass_tabUnselected`)
  set('night', `iv_backgroundGray iv_navigationBackground dialogGiftsBackground`)
  set('hover', `reactionStarSelector`)
  set('shadow', `dialogCardShadow`)
  set('field', `share_linkBackground`)
  set('accent', `glass_tabSelectedText telegram_color_text`)
  set('dangerFill', `botKeyboard_button_danger`)
  set('deepGreen', `botKeyboard_button_success`)
  assert.equal(Object.keys(theme).length, keys.length)
  return keys.map(k => k + '=' + theme[k] + '\n').join('')
}

// Require the lossless subset of getThemeFileValues. A final LF commits the last key.
function parse(file) {
  assert(file.endsWith('\n'), 'Missing final LF')
  const map = {}
  for (const line of file.slice(0, -1).split('\n')) {
    const [, name, value] = /^(\w+)=(#[\da-fA-F]{8}|-?\d+)$/.exec(line) || []
    assert(official.has(name) && !Object.hasOwn(map, name), 'Invalid or duplicate line ' + line)
    if (!value.startsWith('#')) assert(+value >= -2147483648 && +value <= 2147483647, line)
    map[name] = value
  }
  for (const key of keys) assert(Object.hasOwn(map, key), 'Missing ' + key)
  return map
}

function luminance(color) {
  const [r, g, b] = rgb(color).map(x => x / 255)
    .map(x => x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function checks(k, id) {
  const rows = new Map()
  const white = variants.dagr.colors.base
  const black = variants.nott.colors.night
  const value = name => {
    const color = name === 'White' ? white : name === 'Black' ? black : k[name]
    assert(color?.startsWith('#'), name)
    return color
  }
  function test(bg, names, min = 4.5, reason = '') {
    const surface = bg.split('/').reverse().map(value).reduce((b, f) => over(f, b))
    assert(surface.length === 7 || surface.startsWith('#FF'), bg)
    for (const name of names.trim().split(/\s+/)) {
      const a = luminance(over(value(name), surface)) + 0.05
      const b = luminance(surface) + 0.05
      const ratio = Math.max(a / b, b / a)
      const label = name + ' on ' + bg
      const miss = ratio < min
      if (miss) {
        console.log(id, label, ratio.toFixed(2), reason || 'FAIL')
        if (!reason) process.exitCode = 1
      }
      rows.set(label, [min, ratio.toFixed(2) + (miss ? ' *' : '')])
    }
  }
  const icons = (bg, names, reason) => test(bg, names, 3, reason)
  const match = pattern => keys.filter(key => pattern.test(key)).join(' ')
  function block(bg, text, marks) {
    test(bg, text)
    if (marks) icons(bg, marks)
  }

  block('dialogBackground', match(/^dialog(Text|Button$|EmptyText)/),
    'dialogIcon dialogInputField dialogInputFieldActivated dialogRadioBackground dialogRadioBackgroundChecked dialogLineProgress dialogEmptyImage dialog_liveLocationProgress')
  block('dialogSearchBackground', 'dialogSearchText dialogSearchHint', 'dialogSearchIcon')
  test('dialogGiftsBackground', 'dialogGiftsTabText')
  block('windowBackgroundWhite', match(/^windowBackgroundWhite.*(Text\d*$|Header|Button)|^text_Red/),
    'windowBackgroundWhiteGrayIcon windowBackgroundWhiteBlueIcon windowBackgroundWhiteInputField windowBackgroundWhiteInputFieldActivated radioBackground radioBackgroundChecked switchTrack switchTrackChecked switch2Track switch2TrackChecked checkbox checkboxSquareBackground checkboxSquareUnchecked progressCircle')
  test('windowBackgroundGray', 'windowBackgroundWhiteGrayText windowBackgroundWhiteBlackText emptyListPlaceholder')
  test('graySection', 'key_graySectionText')
  test('listSelectorSDK21/windowBackgroundWhite', 'windowBackgroundWhiteBlackText windowBackgroundWhiteGrayText')
  test('windowBackgroundWhiteLinkSelection/windowBackgroundWhite', 'windowBackgroundWhiteBlackText windowBackgroundWhiteLinkText')
  test('dialogLinkSelection/dialogBackground', 'dialogTextLink')
  test('chat_linkSelectBackground/chat_inBubble', 'chat_messageLinkIn')
  test('chat_outLinkSelectBackground/chat_outBubble', 'chat_messageLinkOut')
  test('chat_outBubble', 'chat_outSpokenWord chat_tagAdmin chat_tagCreator')
  test('chat_inBubble', 'chat_tagAdmin chat_tagCreator')
  icons('dialogBackground', 'dialogCheckboxSquareUnchecked dialogCheckboxSquareDisabled dialogRadioBackground dialogRoundCheckBox dialogCheckboxSquareBackground')
  icons('dialog_inlineProgressBackground', 'dialog_inlineProgress')
  icons('actionBarDefault', 'chat_lockIcon chat_muteIcon')
  icons('windowBackgroundWhite', 'bot_loadingIcon pollCreateIcons chat_inlineResultIcon contextProgressOuter1 contextProgressOuter4 key_sheet_scrollUp key_sheet_other sessions_devicesImage login_progressOuter stickers_menu share_icon')
  icons('chat_inBubble', 'chat_TextSelectionCursor')
  icons('voipgroup_listViewBackground', 'voipgroup_connectingProgress voipgroup_scrollUp')
  test('graySection', 'groupcreate_sectionText')
  test('iv_background', 'windowBackgroundWhiteBlackText windowBackgroundWhiteLinkText')
  icons('iv_background', 'iv_ab_progress')
  icons('chat_inArticleCodeBackground', 'chat_inArticleCodeScrollbar chat_inArticleDetailsArrow')
  icons('chat_outArticleCodeBackground', 'chat_outArticleCodeScrollbar chat_outArticleDetailsArrow')
  test('chat_inTableBackground', 'chat_messageTextIn')
  test('chat_outTableBackground', 'chat_messageTextOut')
  test('glass_targetMainTopPanel', 'glass_defaultText')
  icons('glass_targetMainTopPanel', 'glass_defaultIcon')
  block('actionBarDefault', 'actionBarDefaultTitle actionBarDefaultSubtitle actionBarDefaultSearch actionBarDefaultSearchPlaceholder actionBarTabActiveText actionBarTabUnactiveText chat_status', 'actionBarDefaultIcon actionBarTabLine')
  block('actionBarDefaultArchived', 'actionBarDefaultArchivedTitle actionBarDefaultArchivedSearch actionBarDefaultSearchArchivedPlaceholder', 'actionBarDefaultArchivedIcon')
  block('actionBarDefaultSubmenuBackground', 'actionBarDefaultSubmenuItem', 'actionBarDefaultSubmenuItemIcon')
  block('actionBarActionModeReaction', 'actionBarActionModeReactionText', 'actionBarActionModeReactionDot')
  icons('actionBarActionModeDefault', 'actionBarActionModeDefaultIcon')
  for (const bg of ['windowBackgroundWhite', 'chats_tabletSelectedOverlay', 'chats_pinnedOverlay']) {
    block(bg, match(/^chats_(name|secretName|message|date|draft|attachMessage|actionMessage)/),
      'chats_sentCheck chats_sentReadCheck chats_sentClock chats_pinnedIcon chats_muteIcon chats_secretIcon chats_verifiedBackground')
  }
  for (const bg of ['chats_unreadCounter', 'topics_unreadCounter', 'chats_tabUnreadActiveBackground',
    'chats_unreadCounterMuted', 'topics_unreadCounterMuted', 'chats_tabUnreadUnactiveBackground']) {
    test(bg, 'chats_unreadCounterText', 4.5)
    icons(bg, 'chats_mentionIcon')
  }
  block('chats_menuBackground', 'chats_menuItemText', 'chats_menuItemIcon chats_menuItemCheck')
  test('chats_menuTopBackground', 'chats_menuName chats_menuPhone')
  test('chats_menuTopBackgroundCats', 'chats_menuName chats_menuPhoneCats')
  for (const bg of keys.filter(k => /^avatar_background2?(Saved|Archived|Red|Orange|Violet|Green|Cyan|Blue|Pink)/.test(k))) test(bg, 'avatar_text')
  test('chat_inBubble', match(/^avatar_name/))
  block('chat_serviceBackground', 'chat_serviceText chat_serviceLink chat_stickerNameText chat_stickerReplyNameText chat_stickerReplyMessageText chat_stickerViaBotNameText chat_botButtonText', 'chat_serviceIcon')
  block('chat_serviceBackgroundSelected', 'chat_serviceText chat_serviceLink', 'chat_serviceIcon')
  test('chat_wallpaper', 'chat_serviceText chat_secretChatStatusText')
  test('chat_selectedBackground', 'chat_messageTextIn chat_messageTextOut')
  test('chat_textSelectBackground', 'chat_messageTextIn')
  test('chat_inTextSelectionHighlight', 'chat_messageTextIn')
  test('chat_outTextSelectionHighlight/chat_outBubble', 'chat_messageTextOut')
  for (const side of ['In', 'Out']) {
    const p = 'chat_' + side.toLowerCase()
    const bubble = p + 'Bubble'
    for (const bg of [bubble, bubble + 'Selected', bubble + 'SelectedOverlay/' + bubble]) {
      block(bg, 'chat_messageText' + side + ' chat_messageLink' + side + ' ' +
        match(new RegExp('^' + p + '.*Text(Selected)?$')).split(' ').filter(x => !x.includes('ButtonTextSelected')).join(' '),
        match(new RegExp('^' + p + '(Views|Sent|Menu|VoiceSeekbar|AudioSeekbar|Loader|Poll|UpCall|DownCall|ReplyLine|Quote|Instant|PreviewLine|LocationIcon|TextSelectionCursor)')))
      if (side === 'In') test(bg, 'chat_adminText chat_adminSelectedText')
    }
    for (const kind of ['CodeBackground', 'ArticleCodeBackground']) test(p + kind, match(/^code_/))
    test(p + 'ReactionButtonBackground', p + 'ReactionButtonTextSelected')
    icons(p + 'ContactBackground', p + 'ContactIcon')
    for (const state of ['', 'Selected']) {
      icons(p + 'Loader' + state, p + 'MediaIcon' + state + ' ' + p + 'Audio' + state + 'Progress ' + p + 'FileProgress' + state)
    }
    for (const type of ['Default', 'DefaultInline', 'Primary', 'Danger', 'Success']) {
      const btn = 'chat_msgIvButton' + type + side
      test(btn, btn + 'Text')
      test(btn + 'Pressed', btn + 'Text')
    }
  }
  block('chat_compact_background', 'chat_compact_inTimeText chat_compact_inAudioDuration chat_compact_topicSeparatorText chat_compact_pullingDownText chat_compact_topicEmptyText chat_compact_botButtonText chat_compact_replyText', 'chat_compact_inWaveform chat_compact_inWaveformBackground chat_compact_sideButtonIcon chat_compact_inTranscribeButton')
  block('chat_compact_outBackground', 'chat_compact_outTimeText chat_compact_outAccent chat_compact_outSecondaryText chat_compact_spokenWord', 'chat_compact_outCheck chat_compact_outAccentLight chat_compact_outAccentFill chat_compact_outTranscribeButton')
  block('chat_compact_outReplyBackground', 'chat_compact_outReplyText', 'chat_compact_outReplyLine')
  block('chat_compact_actionBackground', 'chat_compact_actionText', 'chat_compact_actionIcon')
  test('chat_compact_reactionBackground', 'chat_compact_reactionText')
  test('chat_compact_reactionBackgroundSelected', 'chat_compact_reactionTextSelected')
  test('chat_reactionServiceButtonBackgroundSelected', 'chat_reactionServiceButtonTextSelected')
  block('chat_messagePanelBackground', 'chat_messagePanelText chat_messagePanelHint chat_replyPanelName chat_searchPanelText chat_fieldOverlayText chat_recordTime chat_recordVoiceCancel',
    'chat_messagePanelCursor chat_messagePanelSend chat_messagePanelIcons chat_replyPanelIcons chat_replyPanelClose chat_searchPanelIcons chat_messagePanelVoiceDelete chat_messagePanelCancelInlineBot')
  block('chat_topPanelBackground', 'chat_topPanelTitle chat_topPanelMessage', 'chat_topPanelClose')
  block('chat_unreadMessagesStartBackground', 'chat_unreadMessagesStartText', 'chat_unreadMessagesStartArrowIcon')
  block('chat_emojiPanelBackground', 'chat_emojiPanelTrendingTitle chat_emojiPanelTrendingDescription chat_emojiPanelEmptyText chat_emojiPanelStickerSetName chat_emojiPanelStickerSetNameHighlight',
    'chat_emojiPanelIcon chat_emojiBottomPanelIcon chat_emojiPanelIconSelected chat_emojiPanelBackspace chat_emojiPanelStickerSetNameIcon')
  icons('chat_emojiSearchBackground', 'chat_emojiSearchIcon')
  icons('chat_recordedVoiceBackground', 'chat_recordedVoicePlayPause chat_recordedVoiceProgress chat_recordedVoiceProgressInner chat_recordedVoiceDot')
  icons('key_chat_messagePanelVoiceLockBackground', 'key_chat_messagePanelVoiceLock')
  block('chat_messagePanelVoiceBackground', 'chat_messagePanelVoiceDuration', 'chat_messagePanelVoicePressed')
  for (const bg of ['chat_botKeyboardButtonBackground', 'chat_botKeyboardButtonBackgroundPressed']) test(bg, 'chat_botKeyboardButtonText')
  for (const bg of ['White', 'Black']) {
    const time = 'chat_mediaTimeBackground/' + bg
    const exception = ''
    test(time, 'chat_mediaTimeText chat_mediaInfoText chat_secretTimeText chat_previewDurationText chat_previewGameText', 4.5, exception)
    icons(time, 'chat_mediaSentCheck chat_mediaSentClock chat_mediaViews chat_mediaMenu', exception)
    for (const state of ['', 'Selected']) icons('chat_mediaLoaderPhoto' + state + '/' + bg,
      'chat_mediaLoaderPhotoIcon' + state + ' chat_mediaProgress', exception)
    test('chat_gifSaveHintBackground/' + bg, 'chat_gifSaveHintText')
    test('undo_background/' + bg, 'undo_infoColor undo_cancelColor')
  }
  for (const state of ['', 'Unscrolled']) {
    block('voipgroup_listViewBackground' + state, 'voipgroup_nameText voipgroup_listeningText voipgroup_speakingText voipgroup_lastSeenText' + state,
      'voipgroup_mutedByAdminIcon voipgroup_mutedIcon' + state)
    icons('voipgroup_actionBar' + state, 'voipgroup_actionBarItems')
  }
  block('voipgroup_dialogBackground', 'voipgroup_leaveCallMenu', 'voipgroup_checkMenu voipgroup_windowBackgroundWhiteInputField voipgroup_windowBackgroundWhiteInputFieldActivated')
  test('voipgroup_searchBackground', 'voipgroup_searchText voipgroup_searchPlaceholder')
  test('returnToCallBackground', 'returnToCallText')
  test('returnToCallMutedBackground', 'returnToCallText')
  block('avatar_backgroundActionBarBlue', 'profile_title profile_status avatar_subtitleInProfileBlue', 'avatar_actionBarIconBlue')
  block('inappPlayerBackground', 'inappPlayerTitle inappPlayerPerformer', 'inappPlayerPlayPause inappPlayerClose')
  block('player_background', 'player_actionBarTitle player_actionBarSubtitle player_time', 'player_button player_buttonActive player_actionBarItems player_progress player_progressBackground')
  block('windowBackgroundWhite', 'profile_tabText profile_tabSelectedText location_sendLocationText location_sendLiveLocationText groupcreate_hintText picker_enabledButton picker_disabledButton featuredStickers_removeButtonText statisticChartSignature statisticChartSignatureAlpha statisticChartBackZoomColor chat_attachContactText chat_attachPermissionText chat_attachActiveTab chat_attachUnactiveTab chat_addContact chat_botSwitchToInlineText telegram_color_text telegram_color_dialogsLogo',
    'calls_callReceivedGreenIcon calls_callReceivedRedIcon profile_creatorIcon profile_tabSelectedLine featuredStickers_addedIcon location_liveLocationProgress sharedMedia_startStopLoadIcon chat_attachPermissionMark chat_attachPermissionImage chat_attachEmptyImage groupcreate_cursor statisticChartChevronColor ' + match(/^statisticChartLine_/))
  block('glass_targetMainTabs', 'glass_tabSelectedText glass_tabUnselected glass_defaultText', 'glass_defaultIcon glass_tabSelected')
  test('sharedMedia_linkPlaceholder', 'sharedMedia_linkPlaceholderText')
  test('share_linkBackground', 'share_linkText')
  block('groupcreate_spanBackground', 'groupcreate_spanText', 'groupcreate_spanDelete')
  block('files_folderIconBackground', 'files_iconText', 'files_folderIcon')
  for (const bg of ['chats_archiveBackground', 'chats_archivePinBackground', 'chats_archivePullDownBackground', 'chats_archivePullDownBackgroundActive']) block(bg, 'chats_archiveText', 'chats_archiveIcon')
  for (const bg of ['featuredStickers_addButton', 'featuredStickers_addButtonPressed', 'featuredStickers_addButton2']) block(bg, 'featuredStickers_buttonText', 'featuredStickers_buttonProgress')
  for (const bg of ['passport_authorizeBackground', 'passport_authorizeBackgroundSelected']) test(bg, 'passport_authorizeText')
  for (const bg of keys.filter(k => /^chat_attach.*Background$/.test(k) && !/Photo|CheckBox/.test(k))) icons(bg, 'chat_attachIcon')
  for (const [bg, label] of Object.entries({
    fastScrollActive: 'fastScrollText', contacts_inviteBackground: 'contacts_inviteText',
    windowBackgroundChecked: 'windowBackgroundCheckText', buttonNeutral: 'buttonNeutralText',
    picker_badge: 'picker_badgeText', chat_goDownButtonCounterBackground: 'chat_goDownButtonCounter',
    botKeyboard_button_primary: 'White', botKeyboard_button_danger: 'White', botKeyboard_button_success: 'White'
  })) test(bg, label)
  for (const [bg, mark] of Object.entries({
    dialogFloatingButton: 'dialogFloatingIcon', dialogFloatingButtonPressed: 'dialogFloatingIcon',
    dialogCheckboxSquareBackground: 'dialogCheckboxSquareCheck', dialogRoundCheckBox: 'dialogRoundCheckBoxCheck',
    checkboxSquareBackground: 'checkboxSquareCheck', checkbox: 'checkboxCheck',
    switchTrackBlue: 'switchTrackBlueThumb', switchTrackBlueChecked: 'switchTrackBlueThumbChecked',
    chats_actionBackground: 'chats_actionIcon', chats_actionPressedBackground: 'chats_actionIcon',
    chats_sentError: 'chats_sentErrorIcon', chat_sentError: 'chat_sentErrorIcon',
    chats_verifiedBackground: 'chats_verifiedCheck', profile_verifiedBackground: 'profile_verifiedCheck',
    profile_actionBackground: 'profile_actionIcon', profile_actionPressedBackground: 'profile_actionIcon',
    chat_attachCheckBoxBackground: 'chat_attachCheckBoxCheck', chat_messagePanelSend: 'White',
    chat_compact_outAccentFill: 'chat_compact_outAccentIcon',
    location_sendLocationBackground: 'location_sendLocationIcon',
    location_sendLiveLocationBackground: 'location_sendLiveLocationIcon',
    location_actionBackground: 'location_actionIcon location_actionActiveIcon',
    location_actionPressedBackground: 'location_actionIcon location_actionActiveIcon'
  })) icons(bg, mark)
  return rows
}

const files = new Map()
const tables = []
const ids = ['nott', 'rokkr', 'dagr']
for (const id of ids) {
  const name = variants[id].name
  const file = 'NOTT ' + name + '.attheme'
  const source = design(id)
  const k = parse(source)
  assert.equal(k.chat_wallpaper, alpha(variants[id].colors.night, 'FF'))
  tables.push(checks(k, id))
  files.set(file, source)
  if (check) parse(read(file))
}
const [night] = tables
const table = ['| Pair | Minimum | ' + ids.map(id => variants[id].name).join(' | ') + ' |',
  '| --- | ---: | ' + ids.map(() => '---:').join(' | ') + ' |']
for (const [label, [min]] of night) {
  table.push('| ' + [label, min, ...tables.map(t => t.get(label)[1])].join(' | ') + ' |')
}
const doc = read('DESIGN.md')
const region = /(<!-- contrast:start -->\n)[\s\S]*?(<!-- contrast:end -->)/
assert(region.test(doc), 'Missing contrast markers')
files.set('DESIGN.md', doc.replace(region, '$1\n' + table.join('\n') + '\n\n$2'))
if (!process.exitCode) {
  for (const [file, content] of files) {
    if (check) assert(read(file) === content, file + ' is out of date')
    else writeFileSync(path(file), content)
  }
  console.log('All three themes pass with ' + keys.length + ' keys and ' + night.size + ' contrast checks each.')
}
