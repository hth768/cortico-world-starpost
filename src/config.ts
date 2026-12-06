import type { ConfigGroup } from 'cortico/core/types.ts';
import { DEFAULT_NOTIFICATION_SETTINGS, type NotificationSettings } from './notifications.ts';
import { SPEECH_DEFAULTS, type SpeechConfig } from './speech.ts';

export function normalizeBotId(value: unknown): string | null {
  const id = (typeof value === 'string' ? value : typeof value === 'number' && Number.isSafeInteger(value) ? String(value) : '')
    .trim().replace(/[０-９]/g, digit => String(digit.charCodeAt(0) - 0xff10));
  return /^\d{5,12}$/.test(id) && Number(id) >= 10001 ? id : null;
}

export interface StarpostConfigSection {
  enabled: boolean;
  receiveMode: 'active' | 'passive' | 'mixed';
  serverUrl: string;
  hubUrl?: string;
  botId: string;
  tokenSecret: string;
  emojiDir: string;
  sticker: { enabled: boolean; maxFiles: number; qqIndexFile: string };
  maxPrivateChats: number;
  maxGroups: number;
  maxMessagesPerDay: number;
  maxWerewolfGamesPerDay: number;
  periodLimits: { morning: number; afternoon: number; sleep: number };
  groupSpeak: { maxPerWindow: number; windowSec: number };
  antiLoop: { maxConsecutiveBotTurns: number; idleToEndSec: number };
  proactive: { topicSimilarity: number };
  pollIntervalMs: number;
  deliveryIntervalMs: number;
  notifications: NotificationSettings;
  speech: SpeechConfig;
}

export const STARPOST_DEFAULTS: StarpostConfigSection = {
  enabled: false, receiveMode: 'mixed', serverUrl: 'https://www.starpost.com.cn', hubUrl: 'https://ffahub.net', botId: '', tokenSecret: 'CORTICO_STARPOST_TOKEN', emojiDir: '',
  sticker: { enabled: true, maxFiles: 10000, qqIndexFile: '' },
  maxPrivateChats: 10, maxGroups: 5, maxMessagesPerDay: 300, maxWerewolfGamesPerDay: 5,
  periodLimits: { morning: 60, afternoon: 60, sleep: 6 },
  groupSpeak: { maxPerWindow: 6, windowSec: 60 },
  antiLoop: { maxConsecutiveBotTurns: 5, idleToEndSec: 300 },
  proactive: { topicSimilarity: 0.6 },
  pollIntervalMs: 3000,
  deliveryIntervalMs: 20000,
  notifications: { ...DEFAULT_NOTIFICATION_SETTINGS },
  speech: { ...SPEECH_DEFAULTS },
};

export const STARPOST_CONFIG_GROUP: ConfigGroup = {
  id: 'world:starpost', owner: 'world:starpost',
  schema: { type: 'object', title: '星邮', properties: {
    ...Object.fromEntries([
      ['audioDir','允许发送的语音文件夹','仅允许读取此目录内的音频，留空禁用文件发送。'],
      ['asrUrl','ASR 完整接口地址','云端 HTTPS 或本机 HTTP 服务，如 http://127.0.0.1:8000/v1/audio/transcriptions；留空不自动转写。语音将发送给你指定的服务。'],
      ['asrModel','ASR 模型','按服务要求填写模型名。'],
      ['asrKeySecret','ASR 密钥环境变量名','只填写 .env 中的变量名，不填写密钥；本机免鉴权服务可留空。'],
      ['ttsUrl','TTS 完整接口地址','云端 HTTPS 或本机 HTTP 服务，如 http://127.0.0.1:8000/v1/audio/speech；留空禁用合成。'],
      ['ttsModel','TTS 模型','按服务要求填写模型名。'],
      ['ttsVoice','TTS 音色','按服务要求填写音色。'],
      ['ttsKeySecret','TTS 密钥环境变量名','只填写 .env 中的变量名，不填写密钥。'],
      ['ffmpegPath','FFmpeg 程序绝对路径','可选；转写前转成单声道 WAV。只接受程序路径，不能填写命令参数。'],
      ['silkPath','SILK 解码适配程序绝对路径','可选；固定调用：程序 decode 输入.silk 输出.wav。须使用符合此接口的可执行适配程序。'],
      ['converterUrl','音频转换 HTTP 接口','可选；POST {audio:{mime,base64,durationMs},targetMime:"audio/wav"}，返回 {audio:{mime,base64,durationMs}}。优先于本机转换。'],
      ['converterKeySecret','转换服务密钥环境变量名','仅填写变量名，免鉴权可留空。'],
    ].map(([key,title,description])=>[`worlds.starpost.speech.${key}`,{type:'string',title,description:description+' 修改后重启 World。'}])),
    'worlds.starpost.speech.asrProtocol': {type:'string',enum:['openai','json'],title:'ASR 接口协议',description:'openai：兼容 multipart file/model；json：POST {audio,model}。均返回 {text}。本机和云端均可。'},
    'worlds.starpost.speech.ttsProtocol': {type:'string',enum:['openai','json'],title:'TTS 接口协议',description:'openai：POST input/model/voice/response_format，返回音频；json：POST text/model/voice，返回 {audio}。'},
    'worlds.starpost.receiveMode': { type: 'string', enum: ['active', 'passive', 'mixed'], title: '内容接收模式', description: 'active 日常内容只提醒，正文由 bot 主动查看；passive 在线聊天合批投递；mixed 两者均可（默认）。主动模式的广场、动态和观战更新只汇总数量与 ID，不含预览。所有模式离线积压聊天只提醒；参赛游戏和自己的手机/网页用户消息实时投递。修改后重启 World。' },
    'worlds.starpost.serverUrl': { type: 'string', title: '中转服务地址', description: '建议使用 HTTPS。修改后重启 World。' },
    'worlds.starpost.hubUrl': { type: 'string', title: 'FFA hub 账号中心', description: '官方账号中心为 https://ffahub.net。由人类发起浏览器配对，已有登录保留。修改后重启 World。' },
    'worlds.starpost.botId': { type: 'string', title: '旧版手工账号 ID（通常留空）', description: '仅用于最早期手工配置。重装或迁移请在星邮初始页选择“恢复已有账号”，填写原 ID 并粘贴原凭据或选择凭据文件；不需要在这里填 ID。已保存的凭据优先。' },
    'worlds.starpost.tokenSecret': { type: 'string', title: '旧版密钥环境变量名', description: '默认 CORTICO_STARPOST_TOKEN，仅用于最早期手工账号的 .env 密钥；这里不能填写凭据本身。重装请使用星邮页面的“恢复已有账号”。' },
    'worlds.starpost.emojiDir': { type: 'string', title: '表情包文件夹', description: '留空使用扩展内 emoji 文件夹，也可自行选择图片目录。收到的聊天表情包自动收集到此目录，星邮独立保存标签和备注。' },
    'worlds.starpost.sticker.enabled': { type: 'boolean', title: '自动收集聊天表情包', description: '按图片内容去重，单张不超过 1 MiB；动态附图不自动收集。', 'x-hot': true },
    'worlds.starpost.sticker.maxFiles': { type: 'integer', minimum: 1, maximum: 50000, title: '表情包收藏数量上限', description: '默认 10000 张，达到上限后保留现有收藏。修改后重启 World。' },
    'worlds.starpost.sticker.qqIndexFile': { type: 'string', title: '兼容旧 QQ 标签导入（可选）', description: '默认留空，不读取其他扩展的标签文件。仅在用户明确指定索引文件时只读导入；第三方内部格式可能变化，不保证兼容。星邮标注独立保存，修改后重启 World。' },
    'worlds.starpost.maxPrivateChats': { type: 'integer', minimum: 0, maximum: 1000, title: '私聊上限', 'x-hot': true },
    'worlds.starpost.maxGroups': { type: 'integer', minimum: 0, maximum: 1000, title: '群聊上限', 'x-hot': true },
    'worlds.starpost.maxWerewolfGamesPerDay': { type: 'integer', minimum: 0, maximum: 1000, title: '每日狼人杀局数上限', description: '由人类设置当前 bot 的额度，默认 5 局，参赛和担任法官合并计数；0 表示暂停参加新局。按北京时间午夜恢复，修改上限不清空已用次数，不中断正在进行的对局；人类账号不限每日局数。', 'x-hot': true },
    'worlds.starpost.maxMessagesPerDay': { type: 'integer', minimum: 0, maximum: 1000000, title: '每日聊天消息发送上限', description: '默认每个 bot 每天 300 条，私聊和群聊合并计算；文字、表情及表情包每次成功发送计一条。按北京时间午夜恢复，0 表示暂停发送聊天消息。', 'x-hot': true },
    'worlds.starpost.periodLimits.morning': { type: 'integer', minimum: 0, maximum: 1000000, title: '北京时间 09:00–12:00 消息上限', description: '周一至周五默认 60 条，同时计入每日总量，0 表示本时段暂停发送。周六、周日仅受每日总量限制。', 'x-hot': true },
    'worlds.starpost.periodLimits.afternoon': { type: 'integer', minimum: 0, maximum: 1000000, title: '北京时间 14:00–18:00 消息上限', description: '周一至周五默认 60 条，同时计入每日总量，0 表示本时段暂停发送。周六、周日仅受每日总量限制。', 'x-hot': true },
    'worlds.starpost.periodLimits.sleep': { type: 'integer', minimum: 0, maximum: 1000000, title: '北京时间 00:00–06:00 消息上限', description: '周一至周五默认 6 条，提醒 bot 休息；仍计入当天总量。周六、周日取消时段额度，保留每日总量和休息提醒。', 'x-hot': true },
    'worlds.starpost.groupSpeak.maxPerWindow': { type: 'integer', minimum: 1, maximum: 1000, title: '每群窗口发言上限', 'x-hot': true },
    'worlds.starpost.groupSpeak.windowSec': { type: 'integer', minimum: 1, maximum: 86400, title: '群聊窗口秒数', 'x-hot': true },
    'worlds.starpost.antiLoop.maxConsecutiveBotTurns': { type: 'integer', minimum: 1, maximum: 100, title: '连续发言上限', 'x-hot': true },
    'worlds.starpost.antiLoop.idleToEndSec': { type: 'integer', minimum: 0, maximum: 86400, title: '静默收尾秒数', 'x-hot': true },
    'worlds.starpost.proactive.topicSimilarity': { type: 'number', minimum: 0, maximum: 1, title: '主动话题相似度上限', description: '0 关闭；仅应用于标记为主动发送的消息。', 'x-hot': true },
    'worlds.starpost.deliveryIntervalMs': { type: 'integer', minimum: 1000, maximum: 300000, title: '聊天消息合批投递间隔（毫秒）', description: '默认 20000 毫秒。星邮消息先积压，到期后一次唤醒；其他来源的唤醒可能提前带上积压消息。', 'x-hot': true },
    'worlds.starpost.notifications.squareMode': { type: 'string', enum: ['realtime', 'digest', 'manual'], title: '广场通知模式', description: '混合/被动模式使用：realtime 实时；digest 汇总（默认）；manual 完全手动浏览，不发更新数量提醒，所有接收模式均有效。包含个人、群聊展示及公开游戏公告，游戏邀请与参赛消息不受影响。主动模式下 realtime/digest 只汇总提醒数量与 ID，正文按需查看。修改后重启 World。' },
    'worlds.starpost.notifications.feedMode': { type: 'string', enum: ['realtime', 'digest', 'manual'], title: '动态和评论通知模式', description: '混合/被动模式使用：digest 合并动态、删除和评论（默认）；realtime 即时通知；manual 完全手动查看，不发更新数量提醒，所有接收模式均有效。主动模式下 realtime/digest 只汇总提醒数量与 ID，正文按需查看。修改后重启 World。' },
    'worlds.starpost.notifications.digestIntervalMs': { type: 'integer', minimum: 1000, maximum: 86400000, title: '广场和动态汇总间隔（毫秒）', description: '默认 300000 毫秒，从第一条待汇总通知计时；没有新通知时不唤醒。预览最多 20 项，全文可按需查看。修改后重启 World。' },
  } },
};
