import * as THREE from 'three';
import { SoundEngine } from './audio.js';
import {
  buildEnvironment,
  buildCatcher3D,
  buildCritter3D,
  buildBambooTrap3D,
  makeSubstituteLog3D,
  makeMagicPortal3D,
  makeWaterRipple3D,
  makeSpotlightCone3D,
  stdMat
} from './models.js';

const CLIENT_ID = Math.random().toString(36).slice(2, 10);
const IS_REMOTE = new URLSearchParams(location.search).has('remote');
if (IS_REMOTE) document.body.classList.add('remote');

const sound = new SoundEngine();

/* ==================== NGÔN NGỮ & KỊCH BẢN LỜI THOẠI ==================== */
const STR = {
  vi: {
    defaultTitle: 'Ai sẽ bị bắt?', desk: 'Bàn giáo viên', full: 'Toàn màn hình',
    skip: 'Tua đến lúc bắt ▸▸', cue: 'hoặc bấm <kbd>Space</kbd>',
    deskWarn: 'Ẩn bảng này trước khi chiếu lớp', remoteGo: 'Bắt đầu trên màn hình lớp',
    closeCard: 'Đóng bảng tên', remoteLast: 'Lần bắt trước:', step1: 'Danh sách tên',
    shuffle: 'Trộn', clear: 'Xoá', sure: 'Chắc chưa?', from: 'Từ', to: 'đến',
    makeNums: 'Tạo', cancel: 'Huỷ', save: 'Lưu', del: 'Xoá',
    listsPh: 'Danh sách lớp đã lưu…', step2: 'Ai bị bắt tiếp theo?',
    step2Hint: 'Bấm chọn thứ tự bí mật. Không chọn ai thì bắt ngẫu nhiên công bằng.',
    nextCatch: 'Lần bắt tới:', random: 'Ngẫu nhiên', thenMore: '{a}, rồi {n} bạn nữa',
    step3: 'Khung cảnh 3D & tuỳ chọn', people: 'Người bắt (3D)', chaos: 'Hỗn loạn (3D)',
    surprise: 'Bất ngờ', drop: 'Bỏ tên đã bị bắt sau mỗi lượt',
    length: 'Độ dài', short: 'Ngắn', normal: 'Vừa', long: 'Dài',
    skillOpt: 'Tuyệt kỹ thoát thân', skillAuto: 'Bất ngờ (30%)', skillAlways: 'Luôn có', skillOff: 'Tắt', skillBtnOn: '⚡ Chiêu thức: Bật', skillBtnOff: '⚡ Chiêu thức: Tắt', importFile: '📂 Nhập .txt / Excel', catchCountOpt: 'Số người bắt / lượt', catch1: '1 bạn', catch2: 'Cặp (2)', catch3: 'Nhóm (3)', importOk: 'Đã nhập {n} tên từ {file}', importEmpty: 'Không tìm thấy tên hợp lệ trong file.', importNeedXlsx: 'Cần có mạng để đọc file Excel (.xlsx), hoặc lưu sang .csv/.txt.', fakeOutSay: 'Khoan… không phải con này!', fakeOutPanic: 'Á! Đừng bắt tớ!!', teaseLines: ['Lêu lêu!', 'Đố bắt được!', 'Ở đằng sau nè!'],
    step4: 'Ngoại hình nhân vật 3D',
    outfit: 'Trang phục', outClassic: 'Truyền thống', outFestive: 'Lễ hội đỏ', outRoyal: 'Hoàng gia',
    accessory: 'Phụ kiện', accDefault: 'Mặc định', accGlasses: 'Kính ngầu', accCrown: 'Vương miện',
    charScale: 'Kích thước', scSmall: 'Nhỏ', scNormal: 'Vừa', scGiant: 'Khổng lồ',
    flockStyle: 'Màu đàn thú', flNatural: 'Tự nhiên', flPastel: 'Pastel', flGold: 'Vàng rực',
    tipsSum: 'Chọn bí mật & phím tắt',
    tips: '<li>Khi đã ẩn Bàn giáo viên, gõ vài chữ đầu của tên (không cần dấu) hoặc số thứ tự trong danh sách, rồi bấm <kbd>Space</kbd> / <kbd>Enter</kbd>. Màn hình không hiện chữ gõ, và người đó chắc chắn bị bắt.</li>' +
      '<li>Bấm <kbd>Esc</kbd> để huỷ chữ vừa gõ (hoặc tự xoá sau 12 giây).</li>' +
      '<li>Quét mã QR bằng điện thoại cùng Wi-Fi để điều khiển kín đáo từ cuối lớp.</li>',
    recent: 'Các lần bắt gần đây', chosen: 'đã chọn',
    qrRemote: '📱 Mã QR điều khiển bằng điện thoại', openRemote: 'Mở cửa sổ điều khiển riêng',
    showClass: 'Ẩn bàn & chiếu cho lớp', again: 'Bắt tiếp', ok: 'OK',
    qrTitle: 'Điều khiển từ xa qua Wi-Fi (Node.js)',
    qrDesc: 'Quét mã bằng điện thoại chung Wi-Fi để chọn tên bí mật và bấm bắt đầu từ xa.',
    copy: 'Chép', copied: 'Đã chép!', addFirst: 'Hãy thêm tên ở bước 1 trước.'
  },
  en: {
    defaultTitle: 'Who will be caught?', desk: 'Teacher’s desk', full: 'Full screen',
    skip: 'Skip to catch ▸▸', cue: 'or press <kbd>Space</kbd>',
    deskWarn: 'Hide this before showing class', remoteGo: 'Start round on class screen',
    closeCard: 'Close winner card', remoteLast: 'Last catch:', step1: 'Names',
    shuffle: 'Shuffle', clear: 'Clear', sure: 'Sure?', from: 'From', to: 'to',
    makeNums: 'Make', cancel: 'Cancel', save: 'Save', del: 'Delete',
    listsPh: 'Saved class lists…', step2: 'Who gets caught next?',
    step2Hint: 'Tap names in secret order. Leave empty for fair random.',
    nextCatch: 'Next catch:', random: 'Random', thenMore: '{a}, then {n} more',
    step3: '3D Scene & options', people: 'Catchers (3D)', chaos: 'Total Chaos (3D)',
    surprise: 'Surprise me', drop: 'Remove caught name after each round',
    length: 'Round length', short: 'Short', normal: 'Normal', long: 'Long',
    skillOpt: 'Escape Skills', skillAuto: 'Surprise (30%)', skillAlways: 'Always', skillOff: 'Off', skillBtnOn: '⚡ Skills: ON', skillBtnOff: '⚡ Skills: OFF', importFile: '📂 Import .txt / Excel', catchCountOpt: 'Catch per round', catch1: '1 student', catch2: 'Pair (2)', catch3: 'Trio (3)', importOk: 'Imported {n} names from {file}', importEmpty: 'No valid names found in file.', importNeedXlsx: 'Internet needed for .xlsx parser, or save as .csv/.txt.', fakeOutSay: 'Wait… not this one!', fakeOutPanic: 'Eek! Not me!!', teaseLines: ['Hehe!', 'Behind you!', 'Can’t catch me!'],
    step4: '3D Character Appearance',
    outfit: 'Outfit', outClassic: 'Classic', outFestive: 'Festive Red', outRoyal: 'Royal Gold',
    accessory: 'Accessory', accDefault: 'Default', accGlasses: 'Shades', accCrown: 'Crown',
    charScale: 'Size', scSmall: 'Small', scNormal: 'Normal', scGiant: 'Giant',
    flockStyle: 'Critter Palette', flNatural: 'Natural', flPastel: 'Pastel', flGold: 'Golden',
    tipsSum: 'Secret pick & shortcuts',
    tips: '<li>With the desk hidden, type the first letters of a name or its list number, then press <kbd>Space</kbd> / <kbd>Enter</kbd>. Nothing appears on screen.</li>' +
      '<li><kbd>Esc</kbd> clears your hidden input (auto-clears after 12s).</li>' +
      '<li>Scan the QR code from your phone on the same Wi-Fi to control silently.</li>',
    recent: 'Recent catches', chosen: 'chosen',
    qrRemote: '📱 Phone Remote QR Code', openRemote: 'Open remote window',
    showClass: 'Hide desk & show class', again: 'Go again', ok: 'OK',
    qrTitle: 'Wi-Fi Remote Control (Node.js)',
    qrDesc: 'Scan on your phone (same Wi-Fi) to secretly pick the next student and trigger rounds.',
    copy: 'Copy', copied: 'Copied!', addFirst: 'Add names in step 1 first.'
  }
};

const SCENES = {
  rice: {
    group: 'people', icon: '🦆', kind: 'duck',
    name: { vi: 'Đồng lúa 3D', en: 'Rice Field 3D' },
    who: { vi: 'Bác Ba', en: 'Uncle Ba' },
    go: { vi: 'Bác Ba, bắt đi!', en: 'Go, Uncle Ba!' },
    kick: { vi: 'Bác Ba bắt được…', en: 'Uncle Ba caught…' },
    leave: { vi: 'Thả vịt & bỏ tên', en: 'Release duck & remove' },
    call: { vi: 'Cạp cạp!', en: 'Quack!' },
    critterPanic: {
      vi: ['Ối chạy mau!', 'Cạp cạp! Không phải tớ!', 'Cứu với!', 'Suýt dính nơm rồi!', 'Hú hồn!'],
      en: ['Run away!', 'Quack! Not me!', 'Help!', 'Too close!', 'Phew!']
    },
    lines: {
      vi: {
        intro: ['Một, hai, ba… xoay nào!', 'Chóng mặt quá, bắt đầu thôi!'],
        search: ['Vịt ơi, vịt à…', 'Nghe tiếng cạp cạp ở đâu đây…', 'Đừng hòng thoát khỏi nơm Bác Ba!', 'Lại đây nào các con…'],
        miss: ['Hụt rồi! Nhanh thế!', 'Trời đất ơi, rõ ràng ở đây mà!', 'Cố tình thả cho chạy đấy nhé!', 'Ăn gian! Bay cao thế!'],
        near: ['Suỵt… ngay trước mũi rồi…', 'Đứng im nào vịt con…'],
        gag: 'Ối! Xin lỗi anh Trâu nha!',
        propReply: 'Nghé ọ… đi đứng kiểu gì thế!',
        water: 'Tùm! Bùn văng hết lên nón rồi!',
        final: ['Suỵt… lần này úp nơm thật đấy!', 'Chuẩn bị tinh thần chưa nào…'],
        got: 'Ha ha! Dính nơm Bác Ba rồi nhé!'
      },
      en: {
        intro: ['One, two, three… spin!', 'Dizzy already, here I come!'],
        search: ['Here, duckies…', 'I can hear you quacking…', 'Nobody escapes Uncle Ba!', 'Come to the basket…'],
        miss: ['Missed! So fast!', 'No way! It was RIGHT there!', 'I meant to miss that!', 'Cheater!'],
        near: ['Shhh… right in front of me…', 'Hold still, little duck…'],
        gag: 'Oops! Sorry, Mr. Buffalo!',
        propReply: 'Mooo… watch where you go!',
        water: 'Splash! Mud everywhere!',
        final: ['Shhh… this time for real!', 'Ready or not, here comes the trap!'],
        got: 'Haha! Caught you!'
      }
    },
    pop: { vi: { run: 'CHẠY!', miss: 'HỤT!', bonk: 'CỐP!', splash: 'TÙM!', got: 'BẮT ĐƯỢC!' }, en: { run: 'RUN!', miss: 'MISS!', bonk: 'BONK!', splash: 'SPLASH!', got: 'GOTCHA!' } }
  },
  tet: {
    group: 'people', icon: '🐐', kind: 'goat',
    name: { vi: 'Sân Tết 3D', en: 'Tết Yard 3D' },
    who: { vi: 'Bé Na', en: 'Little Na' },
    go: { vi: 'Bé Na, bắt đi!', en: 'Go, Little Na!' },
    kick: { vi: 'Bé Na bắt được…', en: 'Little Na caught…' },
    leave: { vi: 'Thả dê & bỏ tên', en: 'Release goat & remove' },
    call: { vi: 'Be-e-e!', en: 'Baa!' },
    critterPanic: {
      vi: ['Be-e! Đừng bắt tớ!', 'Chạy lẹ lên!', 'Úi giời suýt tóm!', 'Lêu lêu không bắt được!', 'Cứu bé dê với!'],
      en: ['Baa! Not me!', 'Run faster!', 'Missed me!', 'Can’t catch me!', 'Help!']
    },
    lines: {
      vi: {
        intro: ['Xoay vòng tròn nào!', 'Bịt mắt bắt dê, bắt đầu!'],
        search: ['Dê ơi, dê trốn ở đâu?', 'Nghe tiếng lục lạc rồi nhé…', 'Chạy đâu cho thoát khỏi Bé Na!', 'Lại đây nhận lì xì nào dê ơi…'],
        miss: ['Á! Vồ hụt rồi!', 'Nhanh như chớp thế!', 'Cố tình vồ trượt đấy nhé!', 'Ui da, đau đầu gối quá!'],
        near: ['Suỵt… nghe tiếng thở rồi…', 'Đứng im nè bạn dê…'],
        gag: 'Ối, hoa mai rụng hết cả sân!',
        propReply: 'Ting ting! Rụng hết lộc Tết!',
        water: 'Úi da!',
        final: ['Trốn kỹ chưa? Bé Na lao tới đây!', 'Lần này không trượt đâu nhé…'],
        got: 'Hì hì! Tóm được bạn dê rồi nè!'
      },
      en: {
        intro: ['Spin, spin, spin!', 'Blindfold goat catch, go!'],
        search: ['Goatie, where are you?', 'I hear your bell…', 'Nowhere to hide!', 'Come get lucky money!'],
        miss: ['Oof! Missed!', 'Too fast!', 'I meant to dive there!', 'Ouch, my knees!'],
        near: ['Shhh… right here…', 'Freeze, little goat…'],
        gag: 'Oops, the Tết blossoms!',
        propReply: 'Sparkle! Petals everywhere!',
        water: 'Whoa!',
        final: ['Ready or not, here I dive!', 'Gotcha locked in…'],
        got: 'Hehe! Got you!'
      }
    },
    pop: { vi: { run: 'CHẠY!', miss: 'HỤT!', bonk: 'RỤNG MAI!', splash: 'OÁI!', got: 'BẮT ĐƯỢC!' }, en: { run: 'RUN!', miss: 'MISS!', bonk: 'PETALS!', splash: 'OOF!', got: 'GOTCHA!' } }
  },
  ufo: {
    group: 'chaos', icon: '🛸', kind: 'cow',
    name: { vi: 'Đĩa bay 3D', en: 'UFO Farm 3D' },
    who: { vi: 'Đĩa bay UFO', en: 'The UFO' },
    go: { vi: 'Hút một con!', en: 'Beam one up!' },
    kick: { vi: 'Đĩa bay hút được…', en: 'The UFO beamed up…' },
    leave: { vi: 'Đưa lên tàu & bỏ tên', en: 'Abduct & remove' },
    call: { vi: 'Ụm bò!', en: 'Moo!' },
    critterPanic: {
      vi: ['Ụm bò! Người ngoài hành tinh!', 'Cứu bò với!', 'Bay lên trời rồi!', 'Chạy khỏi tia xanh mau!', 'Hú vía!'],
      en: ['Moo! Aliens!', 'Save the cows!', 'I’m floating!', 'Run from the beam!', 'Phew!']
    },
    lines: {
      vi: {
        intro: ['Bíp bíp… hạ cánh xuống đồng cỏ!', 'Kích hoạt radar tìm bò sữa…'],
        search: ['Bíp bớp… đang quét đàn bò!', 'Xin chào các bạn bò Trái Đất!', 'Bò nào mũm mĩm nhất nhỉ?', 'Đang dò tìm tín hiệu sữa tươi…'],
        miss: ['Sai tọa độ rồi! Bíp!', 'Bò Trái Đất chạy nhanh quá!', 'Tia hút bị nhiễu sóng!'],
        near: ['Khóa tọa độ chính xác…', 'Đứng yên trong vùng sáng…'],
        gag: 'Hút hết cả đàn lên sao Hỏa… đùa thôi!',
        propReply: 'Ụm bò…!',
        water: 'Zzzap!',
        final: ['Khóa mục tiêu cuối cùng…', 'Tia hút tối đa 100% công suất!'],
        got: 'Hút thành công! Lên tàu thôi! Bíp!'
      },
      en: {
        intro: ['Bleep bleep… landing on pasture!', 'Radar scanning for cows…'],
        search: ['Bleep bloop… scanning cows!', 'Greetings, Earth cows!', 'Which cow is the chubbiest?'],
        miss: ['Wrong coordinates!', 'Cow escaped! Recalculating…', 'Beam interference!'],
        near: ['Coordinates locked…', 'Stay inside the beam…'],
        gag: 'Beam the whole herd… just kidding!',
        propReply: 'Mooo…!',
        water: 'Zzzap!',
        final: ['Final target locked…', 'Tractor beam at 100% power!'],
        got: 'Cow acquired! Bleep!'
      }
    },
    pop: { vi: { run: 'CHẠY!', miss: 'TRƯỢT!', bonk: 'HÚT HẾT!', splash: 'ZAP!', got: 'HÚT TRÚNG!' }, en: { run: 'RUN!', miss: 'MISS!', bonk: 'MASS BEAM!', splash: 'ZAP!', got: 'BEAMED!' } }
  },
  claw: {
    group: 'chaos', icon: '🧸', kind: 'plush',
    name: { vi: 'Máy gắp thú 3D', en: 'Claw Machine 3D' },
    who: { vi: 'Càng gắp 3D', en: 'The Claw' },
    go: { vi: 'Gắp thú nào!', en: 'Grab a prize!' },
    kick: { vi: 'Càng gắp trúng…', en: 'The claw grabbed…' },
    leave: { vi: 'Nhận quà & bỏ tên', en: 'Claim prize & remove' },
    call: { vi: 'Chít chít!', en: 'Squeak!' },
    critterPanic: {
      vi: ['Chít chít! Đừng gắp tớ!', 'Trơn lắm không gắp được đâu!', 'Cứu bé gấu với!', 'Suýt dính càng sắt!', 'May quá!'],
      en: ['Squeak! Not me!', 'Too slippery!', 'Save the plushies!', 'Whoa, close one!', 'Phew!']
    },
    lines: {
      vi: {
        intro: ['Bỏ xu vào… ting ting!', 'Khởi động cần gạt arcade!'],
        search: ['Chọn bé thú bông nào đây ta?', 'Di chuyển sang trái… sang phải…', 'Bé này nhìn mềm mịn quá!', 'Ngắm chuẩn nào…'],
        miss: ['Suýt nữa thì trúng!', 'Càng lỏng quá, tuột mất rồi!', 'Thử lại lượt nữa nào!'],
        near: ['Ngay trên đỉnh đầu rồi…', 'Hạ càng xuống từ từ…'],
        gag: 'TILT! Rung lắc tủ kính!',
        propReply: 'Báo động rung máy!',
        water: 'Keng!',
        final: ['Lượt cuối… giải thưởng đặc biệt!', 'Khóa chặt càng gắp…'],
        got: 'Trúng giải độc đắc rồi! Ting ting!'
      },
      en: {
        intro: ['Insert coin… cha-ching!', 'Arcade joystick ready!'],
        search: ['Which plushie will it be?', 'Moving left… moving right…', 'That one looks super fluffy!'],
        miss: ['So close!', 'It slipped right out!', 'Try again!'],
        near: ['Right above the target…', 'Lowering claw…'],
        gag: 'TILT! Shake the machine!',
        propReply: 'Tilt warning!',
        water: 'Clank!',
        final: ['Last try… grand prize!', 'Claw grip at maximum…'],
        got: 'Winner! Winner!'
      }
    },
    pop: { vi: { run: 'CHẠY!', miss: 'TUỘT!', bonk: 'TILT!', splash: 'KENG!', got: 'TRÚNG RỒI!' }, en: { run: 'RUN!', miss: 'SLIP!', bonk: 'TILT!', splash: 'CLANK!', got: 'PRIZE!' } }
  }
};
const SCENE_KEYS = Object.keys(SCENES);

/* ==================== KHO TUYỆT KỸ THOÁT THÂN KIỂU PHIM / ANIME ==================== */
const ESCAPE_SKILLS = [
  {
    id: 'swap',
    icon: '🔀',
    hl: '#EAD1FA', accent: '#7B3F9E', tint: '#F8EEFF', hex: 0xc47ae6,
    vi: {
      name: 'HOÁN ĐỔI KHÔNG GIAN!',
      speak: 'Tuyệt kỹ! Hoán đổi không gian!',
      sub: 'Tưởng bắt được tớ à? Đổi chỗ cho bạn khác nè!',
      kicker: 'TUYỆT KỸ BẤT NGỜ',
      escapeSay: 'Hề hề, ở lại vui vẻ nhé!',
      victimSay: 'Ủa?! Sao tự nhiên lại là tớ?!'
    },
    en: {
      name: 'SPATIAL SWAP!',
      speak: 'Special skill! Spatial swap!',
      sub: 'Thought you had me? Let’s trade places!',
      kicker: 'PLOT TWIST SKILL',
      escapeSay: 'Hehe, have fun in there!',
      victimSay: 'Wait?! How did I get here?!'
    }
  },
  {
    id: 'teleport',
    icon: '⚡',
    hl: '#C3E8FF', accent: '#1F6BA8', tint: '#ECF7FF', hex: 0x4fc3f7,
    vi: {
      name: 'THUẤN THÂN CHI THUẬT!',
      speak: 'Tuyệt kỹ! Thuấn thân chi thuật!',
      sub: 'Nháy mắt một cái là tớ biến mất rồi!',
      kicker: 'TUYỆT KỸ TỐC ĐỘ',
      escapeSay: 'Tớ ở tận bên này cơ mà!',
      catcherSay: 'Ủa?! Vừa ở trong này sao biến mất rồi?!'
    },
    en: {
      name: 'INSTANT TELEPORT!',
      speak: 'Special skill! Instant teleport!',
      sub: 'Blink and I am gone!',
      kicker: 'SPEED TECHNIQUE',
      escapeSay: 'Over here! Catch me if you can!',
      catcherSay: 'Huh?! Where did it vanish?!'
    }
  },
  {
    id: 'shrink',
    icon: '🔬',
    hl: '#C8F0C4', accent: '#2E7D4F', tint: '#EEFBEF', hex: 0x66bb6a,
    vi: {
      name: 'THU NHỎ THOÁT THÂN!',
      speak: 'Tuyệt kỹ! Thu nhỏ thoát thân!',
      sub: 'Khe hở nhỏ xíu này cũng chui lọt cái vèo!',
      kicker: 'TUYỆT KỸ BIẾN HÌNH',
      escapeSay: 'Lêu lêu! Nhỏ nhưng có võ nhé!',
      catcherSay: 'Á! Nó teo nhỏ chui ra mất rồi!'
    },
    en: {
      name: 'MICRO ESCAPE!',
      speak: 'Special skill! Micro escape!',
      sub: 'Even the tiniest gap is wide enough!',
      kicker: 'MORPH TECHNIQUE',
      escapeSay: 'Tiny but mighty! Bye!',
      catcherSay: 'Whoa! It shrank and slipped out!'
    }
  },
  {
    id: 'substitute',
    icon: '🪵',
    hl: '#FFE08A', accent: '#B55B1A', tint: '#FFF6DC', hex: 0xffb74d,
    vi: {
      name: 'PHÂN THÂN THẾ MẠNG!',
      speak: 'Tuyệt kỹ! Phân thân thế mạng!',
      sub: 'Bùm! Thứ bạn vừa bắt chỉ là khúc gỗ thôi!',
      kicker: 'NHẪN THUẬT BÍ TRUYỀN',
      escapeSay: 'Bị lừa rồi nhé! Hahaha!',
      catcherSay: 'Cái gì?! Khúc gỗ ở đâu ra thế này?!'
    },
    en: {
      name: 'NINJA SUBSTITUTE!',
      speak: 'Special skill! Ninja substitute!',
      sub: 'Poof! That was just a wooden log!',
      kicker: 'NINJA TECHNIQUE',
      escapeSay: 'Tricked you! Hahaha!',
      catcherSay: 'What?! A wooden log?!'
    }
  },
  {
    id: 'gust',
    icon: '🌪️',
    hl: '#FFE45C', accent: '#C62828', tint: '#FFF8D6', hex: 0x64b5f6,
    vi: {
      name: 'BÃO TỐ PHẢN CÔNG!',
      speak: 'Tuyệt kỹ! Bão tố phản công!',
      sub: 'Thổi bay hết tất cả luôn nè!',
      kicker: 'TUYỆT KỸ PHONG BÃO',
      escapeSay: 'Bay màu đi nha! Chạy lẹ thôi!',
      catcherSay: 'Ối giời ơi! Gió ở đâu mạnh thế?!'
    },
    en: {
      name: 'TORNADO PUSHBACK!',
      speak: 'Special skill! Tornado pushback!',
      sub: 'Blowing everything away!',
      kicker: 'WIND TECHNIQUE',
      escapeSay: 'Up, up, and away! See ya!',
      catcherSay: 'Whoa! What a gust of wind!'
    }
  },
  {
    id: 'rescue',
    icon: '🦸',
    hl: '#FFCDD2', accent: '#C62828', tint: '#FFF0F1', hex: 0xef5350,
    vi: {
      name: 'ĐỒNG ĐỘI GIẢI CỨU!',
      speak: 'Tuyệt kỹ! Đồng đội giải cứu!',
      sub: 'Giữ vững nhé! Anh em tới ứng cứu ngay đây!',
      kicker: 'CHI VIỆN BẤT NGỜ',
      rescuerSay: 'Xông lên! Trả bạn tớ đây!',
      escapeSay: 'Cảm ơn đồng đội! Chạy lẹ thôi!',
      catcherSay: 'Á! Đứa nào vừa húc vào chân tôi thế?!'
    },
    en: {
      name: 'TEAMMATE RESCUE!',
      speak: 'Special skill! Teammate rescue!',
      sub: 'Hang tight! Reinforcements incoming!',
      kicker: 'RESCUE ASSIST',
      rescuerSay: 'Charge! Let my friend go!',
      escapeSay: 'Thanks buddy! Let’s bolt!',
      catcherSay: 'Oof! Who just bumped into me?!'
    }
  }
];
let skillRoundCount = 0;
let lastSkillId = '';
let tempFxObjects = [];


/* ==================== TRẠNG THÁI & ĐỒNG BỘ NODE.JS ==================== */
let state = {
  title: '',
  names: ['Anh', 'Bình', 'Châu', 'Duy', 'Giang', 'Hiếu', 'Lan', 'Mai', 'Ngọc', 'Phúc', 'Quân', 'Thảo'],
  next: [],
  dropWinner: false,
  length: 'normal',
  sound: true,
  log: [],
  theme: 'rice',
  lang: 'vi',
  skillMode: 'auto',
  catchCount: 1,
  appearance: {
    outfit: 'classic',
    accessory: 'default',
    scale: 'normal',
    flockStyle: 'natural'
  }
};
let savedLists = {};
let lanUrls = [location.origin];
let activeSceneId = 'rice';
let lastWinners = [];
let typed = '', typedTimer = null;

const $ = id => document.getElementById(id);
const L = () => (state.lang === 'en' ? 'en' : 'vi');
const t = (k, vars) => {
  let s = STR[L()][k] ?? STR.vi[k] ?? k;
  if (vars) s = s.replace(/\{(\w+)\}/g, (_, key) => vars[key] ?? '');
  return s;
};
const tr = obj => (obj ? (obj[L()] || obj.vi) : '');
const any = arr => arr[Math.floor(cryptoRand() * arr.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const easeOut = p => 1 - Math.pow(1 - p, 3);
const easeIn = p => p * p * p;

function cryptoRand() {
  const b = new Uint32Array(1);
  crypto.getRandomValues(b);
  return b[0] / 4294967296;
}
function plain(s) {
  return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/[^a-z0-9]/g, '');
}
function locate(list, wanted) {
  let i = list.indexOf(wanted);
  if (i >= 0) return i;
  const w = plain(wanted);
  if (!w) return -1;
  const p = list.map(plain);
  i = p.indexOf(w);
  if (i < 0) i = p.findIndex(x => x.startsWith(w));
  if (i < 0) i = p.findIndex(x => x.includes(w));
  return i;
}
function esc(s) {
  return String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}
function lerpAngle(a, b, k) {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * k;
}

const STORAGE_STATE_KEY = 'blindfold_catch_3d_gh_state_v1';
const STORAGE_LISTS_KEY = 'blindfold_catch_3d_gh_lists_v1';

const DEFAULT_GH_LISTS = {
  'Mẫu 12 bạn': ['Anh', 'Bình', 'Châu', 'Duy', 'Giang', 'Hiếu', 'Lan', 'Mai', 'Ngọc', 'Phúc', 'Quân', 'Thảo']
};

function loadLocalState() {
  try {
    const raw = localStorage.getItem(STORAGE_STATE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      state = {
        ...state,
        ...parsed,
        appearance: { ...state.appearance, ...(parsed.appearance || {}) }
      };
    }
  } catch {}
}

function loadLocalLists() {
  try {
    const raw = localStorage.getItem(STORAGE_LISTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        savedLists = parsed;
        return;
      }
    }
  } catch {}
  savedLists = { ...DEFAULT_GH_LISTS };
}

function pushState() {
  try {
    localStorage.setItem(STORAGE_STATE_KEY, JSON.stringify(state));
  } catch {}
}

function pushLists() {
  try {
    localStorage.setItem(STORAGE_LISTS_KEY, JSON.stringify(savedLists));
  } catch {}
}

function sendCommand() {}

function connectSSE() {
  const badge = $('connBadge');
  if (badge) {
    badge.textContent = '● Static';
    badge.classList.remove('off');
  }
}

/* ==================== THREE.JS 3D ENGINE ==================== */
let renderer, threeScene, camera, worldGroup, envGroup, fxGroup;
let hemiLight, dirLight, accentLight, dramaSpot, spotlightCone;
let catcher = null, bambooTrap = null, sceneProp = null, envAnim = null;
let envBaseColors = { bg: new THREE.Color(0xc2e6ff), fog: new THREE.Color(0xd8f0ff), hemiI: 1.0, dirI: 1.48 };
let dramaMood = 0, dramaMoodT = 0;
let idleBreathTimer = 2.0, idleTeaseTimer = 3.5, idlePondTimer = 2.2;
let beamMesh = null, beamRings = [];
let critters = [], particles3D = [], confetti3D = [];
let hunting = false, skipping = false, timeScale = 1, speedUp = 1;
let simClock = 0, shakeMag = 0, mouseParallax = { x: 0, y: 0 };
let camPos = new THREE.Vector3(0, 11.2, 16.5), camLook = new THREE.Vector3(0, 1.2, 0);
let camPosT = camPos.clone(), camLookT = camLook.clone();
let activeBubbles = [];
let timers = [], conds = [];

const ARENA = { x: 8.6, z: 5.2 };

function initThree() {
  const canvas = $('canvas3d');
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  threeScene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 140);
  camera.position.copy(camPos);
  camera.lookAt(camLook);

  hemiLight = new THREE.HemisphereLight(0xfff6e5, 0x6b8e4e, 0.95);
  threeScene.add(hemiLight);

  dirLight = new THREE.DirectionalLight(0xfff4d6, 1.45);
  dirLight.position.set(12, 20, 12);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.set(2048, 2048);
  dirLight.shadow.camera.near = 2;
  dirLight.shadow.camera.far = 55;
  dirLight.shadow.camera.left = -16;
  dirLight.shadow.camera.right = 16;
  dirLight.shadow.camera.top = 14;
  dirLight.shadow.camera.bottom = -14;
  dirLight.shadow.bias = -0.0004;
  threeScene.add(dirLight);

  accentLight = new THREE.PointLight(0xffd56b, 0, 22);
  dramaSpot = new THREE.SpotLight(0xfff1b8, 0, 32, Math.PI / 5.5, 0.55, 1.0);
  dramaSpot.position.set(0, 14, 2);
  dramaSpot.target.position.set(0, 0, 0);
  threeScene.add(accentLight, dramaSpot, dramaSpot.target);

  worldGroup = new THREE.Group();
  envGroup = new THREE.Group();
  fxGroup = new THREE.Group();
  threeScene.add(envGroup, worldGroup, fxGroup);

  const stageWrap = $('stageWrap');
  const fit = () => {
    const r = stageWrap.getBoundingClientRect();
    if (!r.width || !r.height) return;
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(fit).observe(stageWrap);
  window.addEventListener('resize', fit);
  stageWrap.addEventListener('mousemove', e => {
    const r = stageWrap.getBoundingClientRect();
    mouseParallax.x = ((e.clientX - r.left) / r.width - 0.5) * 1.4;
    mouseParallax.y = ((e.clientY - r.top) / r.height - 0.5) * 0.7;
  });
  fit();
}

function clearGroup(g) { while (g.children.length) g.remove(g.children[0]); }

function randomArenaSpot() {
  for (let i = 0; i < 24; i++) {
    const x = (Math.random() - 0.5) * ARENA.x * 1.75;
    const z = (Math.random() - 0.5) * ARENA.z * 1.65;
    if (activeSceneId === 'rice' && Math.hypot(x - 5.6, z - 1.2) < 3.4 && i < 14) continue;
    if (sceneProp && Math.hypot(x - sceneProp.position.x, z - sceneProp.position.z) < 2.8) continue;
    return { x, z };
  }
  return { x: 0, z: 1.5 };
}

function makeCritterEntity(name, kind, idx) {
  const g = buildCritter3D(name, kind, idx, state.appearance?.flockStyle || 'natural');
  const tagEl = document.createElement('div');
  tagEl.className = 'name-tag';
  tagEl.textContent = name;
  $('overlay2d').appendChild(tagEl);

  const pos = randomArenaSpot();
  g.position.set(pos.x, 0, pos.z);
  g.userData = {
    ...g.userData,
    name, kind, tagEl,
    vx: 0, vz: 0, vy: 0,
    tx: pos.x, tz: pos.z,
    rest: Math.random() * 2,
    ph: Math.random() * 6,
    fear: 0, alert: 0, caught: false, trapped: false,
    hop: false, oblivious: false, goal: null,
    flinch: 0, swimming: false, teasing: 0, rippleTimer: 0
  };
  return g;
}

function rebuildCatcherAndCritters() {
  if (IS_REMOTE || !worldGroup) return;
  const oldPos = catcher ? catcher.position.clone() : new THREE.Vector3(0, 0, 0);
  if (catcher) worldGroup.remove(catcher);
  if (bambooTrap) { worldGroup.remove(bambooTrap); bambooTrap = null; }

  const built = buildCatcher3D(activeSceneId, state.appearance);
  catcher = built.catcher;
  beamMesh = built.beamMesh;
  beamRings = built.beamRings;
  catcher.position.set(oldPos.x, catcher.userData.baseY, oldPos.z);
  worldGroup.add(catcher);

  if (activeSceneId === 'rice') {
    bambooTrap = buildBambooTrap3D();
    bambooTrap.userData.scaleT = 1;
    worldGroup.add(bambooTrap);
  }

  critters.forEach(c => {
    worldGroup.remove(c);
    c.userData.tagEl?.remove();
  });
  critters = [];
  syncCritters();
}

function load3DScene(id) {
  if (!SCENES[id]) id = 'rice';
  activeSceneId = id;
  clearGroup(envGroup);
  clearGroup(worldGroup);
  clearGroup(fxGroup);
  $('overlay2d').innerHTML = '';
  critters = []; particles3D = []; confetti3D = []; activeBubbles = []; tempFxObjects = [];
  beamMesh = null; beamRings = []; bambooTrap = null;

  const env = buildEnvironment(id, envGroup, threeScene, { hemiLight, dirLight, accentLight });
  sceneProp = env.sceneProp;
  envAnim = env.animItems;

  const built = buildCatcher3D(id, state.appearance);
  catcher = built.catcher;
  beamMesh = built.beamMesh;
  beamRings = built.beamRings;
  worldGroup.add(catcher);

  if (id === 'rice') {
    bambooTrap = buildBambooTrap3D();
    bambooTrap.userData.scaleT = 1;
    worldGroup.add(bambooTrap);
  }

  envBaseColors = {
    bg: threeScene.background ? threeScene.background.clone() : new THREE.Color(0xc2e6ff),
    fog: threeScene.fog ? threeScene.fog.color.clone() : new THREE.Color(0xd8f0ff),
    hemiI: hemiLight.intensity,
    dirI: dirLight.intensity
  };
  dramaMood = 0; dramaMoodT = 0;
  spotlightCone = makeSpotlightCone3D();
  fxGroup.add(spotlightCone);

  syncCritters();
  resetCamera();
  sound.prepScene(id, L());
  $('goBtn').textContent = tr(SCENES[id].go);
}

function syncCritters() {
  if (IS_REMOTE || !worldGroup) return;
  const kind = SCENES[activeSceneId].kind;
  const old = [...critters];
  const next = [];
  state.names.forEach((name, idx) => {
    const found = old.findIndex(c => c && c.userData.name === name && c.userData.kind === kind);
    if (found >= 0) {
      next.push(old[found]);
      old[found] = null;
    } else {
      const c = makeCritterEntity(name, kind, idx);
      worldGroup.add(c);
      next.push(c);
    }
  });
  old.forEach(c => {
    if (c) {
      worldGroup.remove(c);
      c.userData.tagEl?.remove();
    }
  });
  critters = next;
  const sc = clamp(1.12 - critters.length * 0.012, 0.74, 1.08);
  critters.forEach(c => c.scale.setScalar(sc));
}

function resetCamera() {
  if (activeSceneId === 'claw') {
    camPosT.set(0, 6.2, 18.8);
    camLookT.set(0, 4.0, 0);
  } else {
    camPosT.set(0, 10.6, 16.2);
    camLookT.set(0, 1.3, 0.5);
  }
}

/* ==================== HIỆU ỨNG HẠT 3D & BONG BÓNG THOẠI ==================== */
function burst3D(pos, color, count = 16, opts = {}) {
  const geo = opts.flat ? new THREE.PlaneGeometry(0.28, 0.18) : new THREE.DodecahedronGeometry(opts.size || 0.16);
  const mat = stdMat(color);
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(geo, mat);
    m.position.copy(pos);
    const a = Math.random() * Math.PI * 2;
    const sp = (opts.speed || 4.5) * (0.4 + Math.random() * 0.9);
    m.userData = {
      vx: Math.cos(a) * sp,
      vy: (opts.up || 5.2) * (0.5 + Math.random() * 0.8),
      vz: Math.sin(a) * sp,
      rot: (Math.random() - 0.5) * 10,
      life: 0,
      max: opts.life || 1.1,
      gravity: opts.gravity ?? 15
    };
    fxGroup.add(m);
    particles3D.push(m);
  }
}

function launchConfetti3D(center) {
  const colors = [0xff4f79, 0xffe45c, 0x4fc3f7, 0x66bb6a, 0xab47bc, 0xffa726];
  const geo = new THREE.PlaneGeometry(0.32, 0.18);
  for (let i = 0; i < 100; i++) {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: colors[i % colors.length], side: THREE.DoubleSide }));
    m.position.set(center.x + (Math.random() - 0.5) * 1.5, center.y + 1.8, center.z + (Math.random() - 0.5) * 1.5);
    const a = Math.random() * Math.PI * 2;
    const sp = 3 + Math.random() * 6.5;
    m.userData = {
      vx: Math.cos(a) * sp,
      vy: 6.5 + Math.random() * 7,
      vz: Math.sin(a) * sp,
      rx: (Math.random() - 0.5) * 12,
      ry: (Math.random() - 0.5) * 12,
      life: 0,
      max: 2.8 + Math.random()
    };
    fxGroup.add(m);
    confetti3D.push(m);
  }
}

function projectToScreen(vec3) {
  const v = vec3.clone().project(camera);
  const wrap = $('stageWrap');
  return {
    x: (v.x * 0.5 + 0.5) * wrap.clientWidth,
    y: (-v.y * 0.5 + 0.5) * wrap.clientHeight
  };
}

function showBubble(worldObj, text, ms = 1400, small = false) {
  if (!text) return;
  const el = document.createElement('div');
  el.className = 'speech-bubble' + (small ? ' small' : '');
  el.textContent = text;
  $('overlay2d').appendChild(el);
  activeBubbles.push({ el, obj: worldObj, yOff: small ? 2.1 : 4.0, until: simClock + ms });
}

function showPopWord(worldPos, text) {
  const p = projectToScreen(worldPos);
  const el = document.createElement('div');
  el.className = 'pop-word';
  el.textContent = text;
  el.style.left = clamp(p.x, 90, $('stageWrap').clientWidth - 90) + 'px';
  el.style.top = clamp(p.y, 70, $('stageWrap').clientHeight - 70) + 'px';
  $('overlay2d').appendChild(el);
  setTimeout(() => el.remove(), 950);
}

function flashScreen() {
  const fl = $('flashOverlay');
  fl.style.transition = 'none';
  fl.style.opacity = '0.6';
  requestAnimationFrame(() => {
    fl.style.transition = 'opacity .45s ease-out';
    fl.style.opacity = '0';
  });
}

/* ==================== TIMELINE & TRAP KINEMATICS ==================== */
const wait = ms => new Promise(r => timers.push({ at: simClock + ms, r }));
const until = (fn, maxMs = 4000) => new Promise(r => conds.push({ fn, r, at: simClock + maxMs }));

function moveCatcherTo(x, z, speed = 6.5, mode = 'run', maxMs = 2800) {
  const u = catcher.userData;
  u.target = new THREE.Vector3(clamp(x, -ARENA.x, ARENA.x), u.baseY, clamp(z, -ARENA.z, ARENA.z));
  u.speed = speed;
  u.mode = mode;
  return until(() => !u.target, maxMs);
}

function tweenTrapTo(targetPos, durMs = 260, arc = 1.4, finalMode = 'grounded') {
  if (!bambooTrap) return Promise.resolve();
  const td = bambooTrap.userData;
  const from = bambooTrap.position.clone();
  const fromRot = bambooTrap.rotation.clone();
  td.mode = 'tween';
  return new Promise(resolve => {
    td.tw = {
      from, to: targetPos.clone(), fromRot,
      t0: simClock, dur: durMs, arc, finalMode, resolve
    };
  });
}

function dodgeCritter(c, fromPos) {
  const u = c.userData;
  u.oblivious = false; u.goal = null; u.fear = 1.6; u.alert = 1.4; u.hop = true;
  const dx = c.position.x - fromPos.x, dz = c.position.z - fromPos.z;
  const d = Math.hypot(dx, dz) || 1;
  u.vx = (dx / d) * 6.8 + (Math.random() - 0.5) * 3;
  u.vz = (dz / d) * 5.2 + (Math.random() - 0.5) * 3;
  u.vy = 6.2;
  sound.playAnimal(u.kind, true);
  const S = SCENES[activeSceneId];
  showBubble(c, any(S.critterPanic[L()]), 1000, true);
  burst3D(c.position.clone().add(new THREE.Vector3(0, 0.7, 0)), 0xffffff, 10, { speed: 3.5, up: 4, life: 0.7, size: 0.12 });
}

function scatterNear(pos, radius = 4.2, except = null) {
  critters.forEach(c => {
    if (c === except || c.userData.caught) return;
    if (c.position.distanceTo(pos) < radius) {
      c.userData.fear = 1.1;
      c.userData.alert = 0.9;
    }
  });
}

/* ==================== ĐẠO DIỄN LƯỢT CHƠI 3D ==================== */
function pickWinners(secret, count = 1) {
  const list = state.names;
  const want = clamp(parseInt(count, 10) || 1, 1, Math.min(3, list.length));
  const picked = [];
  const used = new Set();

  if (secret) {
    const i = list.indexOf(secret);
    if (i >= 0 && !used.has(i)) { picked.push({ idx: i, chosen: true }); used.add(i); }
  }
  let queueChanged = false;
  while (picked.length < want && state.next.length) {
    const wanted = state.next.shift();
    queueChanged = true;
    const j = locate(list, wanted);
    if (j >= 0 && !used.has(j)) { picked.push({ idx: j, chosen: true }); used.add(j); }
  }
  if (queueChanged) pushState();

  const avail = [];
  for (let i = 0; i < list.length; i++) if (!used.has(i)) avail.push(i);
  while (picked.length < want && avail.length) {
    const k = Math.floor(cryptoRand() * avail.length);
    const idx = avail.splice(k, 1)[0];
    picked.push({ idx, chosen: false });
    used.add(idx);
  }
  return picked;
}

function pickDecoy(exclude) {
  const exSet = new Set(Array.isArray(exclude) ? exclude : [exclude]);
  const pool = critters.filter(c => !exSet.has(c) && !c.userData.caught && !c.userData.trapped);
  if (pool.length) return any(pool);
  return Array.isArray(exclude) ? exclude[0] : exclude;
}

function getTargetOffsets(count) {
  if (count <= 1) return [[0, 0]];
  if (count === 2) return [[-0.58, 0.08], [0.58, -0.08]];
  return [[-0.64, 0.34], [0.64, 0.34], [0, -0.48]];
}

function setDramaSpotlight(on, targetPos = null) {
  dramaMoodT = on ? 1 : 0;
  if (on && targetPos) {
    dramaSpot.position.set(targetPos.x, 14, targetPos.z + 1.5);
    dramaSpot.target.position.set(targetPos.x, 0, targetPos.z);
    if (spotlightCone) spotlightCone.position.set(targetPos.x, 0, targetPos.z);
  }
}

function setActionCam(targetSpot) {
  if (activeSceneId === 'ufo') {
    camPosT.set(targetSpot.x + 3.4, 3.8, targetSpot.z + 6.4);
    camLookT.set(targetSpot.x, 3.2, targetSpot.z);
  } else if (activeSceneId === 'claw') {
    camPosT.set(targetSpot.x * 0.65 + 2.6, 3.6, targetSpot.z + 7.6);
    camLookT.set(targetSpot.x, 2.2, targetSpot.z);
  } else {
    const dx = targetSpot.x - catcher.position.x;
    const dz = targetSpot.z - catcher.position.z;
    const d = Math.hypot(dx, dz) || 1;
    const bx = catcher.position.x - (dx / d) * 3.8 + (dz / d) * 1.45;
    const bz = catcher.position.z - (dz / d) * 3.8 - (dx / d) * 1.45;
    camPosT.set(clamp(bx, -11, 11), 3.15, clamp(bz, 2.8, 12.8));
    camLookT.set(targetSpot.x, 1.15, targetSpot.z);
  }
}

// Vị trí đứng của Bác Ba cách mục tiêu đúng tầm tay (2.15 đơn vị)
function standSpotFor(targetPos) {
  const side = catcher.position.x <= targetPos.x ? -1 : 1;
  let sx = targetPos.x + side * 2.15;
  if (Math.abs(sx) > ARENA.x - 0.6) sx = targetPos.x - side * 2.15;
  return new THREE.Vector3(sx, 0, targetPos.z);
}

async function runMissMove(winner) {
  const S = SCENES[activeSceneId];
  const decoy = pickDecoy(winner);
  const u = catcher.userData;
  decoy.userData.oblivious = true;

  showBubble(catcher, any(S.lines[L()].search), 1150);
  sound.playVoice(activeSceneId, L(), activeSceneId === 'ufo' || activeSceneId === 'claw' ? 'tsearch0' : 'search0');

  if (activeSceneId === 'ufo') {
    await moveCatcherTo(decoy.position.x, decoy.position.z, 8.5, 'run', 1600);
    u.beamPowerT = 1; sound.playUfoBeam();
    await wait(240);
    dodgeCritter(decoy, new THREE.Vector3(catcher.position.x, 0, catcher.position.z));
    await wait(450);
    u.beamPowerT = 0;
  } else if (activeSceneId === 'claw') {
    sound.playClawWhirr();
    u.clawOpenT = 1;
    await moveCatcherTo(decoy.position.x, decoy.position.z, 7.5, 'run', 1500);
    await wait(160);
    u.trapDownT = 1;
    setTimeout(() => dodgeCritter(decoy, new THREE.Vector3(catcher.position.x, 0, catcher.position.z)), 220);
    await wait(440);
    u.clawOpenT = 0; sound.playClawGrab();
    await wait(260);
    u.trapDownT = 0;
    await wait(360);
  } else if (activeSceneId === 'rice') {
    const st = standSpotFor(decoy.position);
    await moveCatcherTo(st.x, st.z, 8.5, 'dash', 1600);
    u.facing = Math.atan2(decoy.position.x - catcher.position.x, decoy.position.z - catcher.position.z);
    // Giơ nơm cao chuẩn bị úp
    u.armPose = 'raise'; u.crouchT = 0.2;
    bambooTrap.userData.mode = 'raise';
    await wait(220);

    // Úp nơm thẳng đứng xuống vị trí vịt (vịt nhảy né ra kịp!)
    const targetGround = new THREE.Vector3(decoy.position.x, 0, decoy.position.z);
    u.armPose = 'holdTrap'; u.crouchT = 0.65;
    sound.playWhoosh();
    setTimeout(() => dodgeCritter(decoy, catcher.position), 110);
    await tweenTrapTo(targetGround, 220, 1.1, 'grounded');
    sound.playThud(); shakeMag = 0.35;
    burst3D(targetGround.clone().add(new THREE.Vector3(0, 0.2, 0)), 0xd9c29c, 12, { speed: 4, up: 3.5, life: 0.6 });
    await wait(360);

    // Nhấc nơm lên lại
    u.crouchT = 0; u.armPose = 'carry';
    bambooTrap.userData.mode = 'carry';
  } else {
    // Bé Na vồ trượt
    const st = standSpotFor(decoy.position);
    await moveCatcherTo(st.x, st.z, 8.5, 'dash', 1600);
    u.facing = Math.atan2(decoy.position.x - catcher.position.x, decoy.position.z - catcher.position.z);
    u.armPose = 'dive'; u.tiltT = 0.72; u.crouchT = 0.6;
    sound.playWhoosh();
    setTimeout(() => dodgeCritter(decoy, catcher.position), 140);
    await wait(320);
    sound.playThud(); shakeMag = 0.35;
    burst3D(new THREE.Vector3(decoy.position.x, 0.2, decoy.position.z), 0xd9c29c, 12, { speed: 4, up: 3.5, life: 0.6 });
    await wait(360);
    u.tiltT = 0; u.crouchT = 0; u.armPose = 'grope';
  }

  showPopWord(decoy.position.clone().add(new THREE.Vector3(0, 2.2, 0)), S.pop[L()].miss);
  showBubble(catcher, any(S.lines[L()].miss), 1150);
  sound.playVoice(activeSceneId, L(), 'miss0');
  decoy.userData.oblivious = false;
  await wait(420);
}

async function runGagMove() {
  const S = SCENES[activeSceneId];
  const u = catcher.userData;

  if (activeSceneId === 'rice' && sceneProp) {
    if (Math.random() < 0.55) {
      await moveCatcherTo(sceneProp.position.x + 2.0, sceneProp.position.z, 8.2, 'dash', 1600);
      sound.playBonk(); sound.playBuffalo();
      shakeMag = 0.55; sceneProp.userData.shake = 1.2;
      u.dizzy = 1.6; u.tiltT = -0.55;
      showPopWord(sceneProp.position.clone().add(new THREE.Vector3(0, 2.6, 0)), S.pop[L()].bonk);
      showBubble(catcher, S.lines[L()].gag, 1300);
      showBubble(sceneProp, S.lines[L()].propReply, 1200, true);
      await wait(920);
      u.tiltT = 0;
    } else {
      await moveCatcherTo(5.2, 1.2, 8.2, 'dash', 1600);
      sound.playSplash(true); shakeMag = 0.45;
      burst3D(new THREE.Vector3(5.2, 0.4, 1.2), 0x8b6a3e, 24, { speed: 5.5, up: 7, life: 1.0, size: 0.16 });
      showPopWord(new THREE.Vector3(5.2, 2.8, 1.2), S.pop[L()].splash);
      showBubble(catcher, S.lines[L()].water, 1300);
      await wait(850);
      await moveCatcherTo(1.8, 1.0, 4.5, 'run', 1200);
    }
  } else if (activeSceneId === 'tet' && sceneProp) {
    await moveCatcherTo(sceneProp.position.x + 1.6, sceneProp.position.z, 8.5, 'dash', 1600);
    sound.playBonk(); sound.playSparkle();
    shakeMag = 0.45; sceneProp.userData.shake = 1.4;
    u.dizzy = 1.3;
    burst3D(sceneProp.position.clone().add(new THREE.Vector3(0, 3.8, 0)), 0xffd740, 36, { speed: 4.5, up: 3.5, life: 2.2, flat: true, gravity: 3.2 });
    showPopWord(sceneProp.position.clone().add(new THREE.Vector3(0, 4.2, 0)), S.pop[L()].bonk);
    showBubble(catcher, S.lines[L()].gag, 1300);
    showBubble(sceneProp, S.lines[L()].propReply, 1100, true);
    await wait(950);
  } else if (activeSceneId === 'ufo') {
    await moveCatcherTo(0, 0, 7, 'run', 1200);
    u.beamPowerT = 1.6; sound.playUfoBeam(); shakeMag = 0.25;
    showBubble(catcher, S.lines[L()].gag, 1300);
    showPopWord(new THREE.Vector3(0, 4.5, 0), S.pop[L()].bonk);
    critters.forEach((c, i) => {
      c.userData.hop = true; c.userData.vy = 7.2 + Math.random() * 2.5;
      if (i < 2) showBubble(c, any(S.critterPanic[L()]), 950, true);
    });
    await wait(950);
    u.beamPowerT = 0;
  } else if (activeSceneId === 'claw') {
    shakeMag = 0.75; sound.playClawGrab();
    showPopWord(new THREE.Vector3(0, 5.2, 0), 'TILT!');
    showBubble(catcher, S.lines[L()].gag, 1200);
    critters.forEach((c, i) => {
      c.userData.hop = true; c.userData.vy = 5.8 + Math.random() * 3;
      if (i < 2) showBubble(c, any(S.critterPanic[L()]), 950, true);
    });
    await wait(850);
  }
}

async function runSpinOrDash() {
  const S = SCENES[activeSceneId];
  const u = catcher.userData;
  showBubble(catcher, any(S.lines[L()].search), 1000);
  if (Math.random() < 0.5) {
    u.spin = true; sound.playWhoosh();
    await wait(550);
    u.spin = false; u.dizzy = 0.8;
    scatterNear(catcher.position, 4.5);
    await wait(240);
  } else {
    const p = randomArenaSpot();
    await moveCatcherTo(p.x, p.z, 9.2, 'dash', 1300);
    sound.playSkid();
    scatterNear(catcher.position, 4.2);
    burst3D(new THREE.Vector3(catcher.position.x, 0.15, catcher.position.z), 0xe0d6c2, 8, { speed: 3, up: 2, life: 0.5 });
    await wait(220);
  }
}


/* ==================== MÀN HÌNH CUT-IN & THỰC THI TUYỆT KỸ 3D ==================== */
function getBaseCritterScale() {
  return clamp(1.12 - critters.length * 0.012, 0.74, 1.08);
}

function addTempFx(obj, maxSec, updateFn = null) {
  fxGroup.add(obj);
  tempFxObjects.push({ obj, life: 0, max: maxSec, update: updateFn });
}

async function playSkillCutIn(skill, casterCritter) {
  const cut = $('skillCutin');
  const txt = skill[L()];
  cut.style.setProperty('--cut-hl', skill.hl);
  cut.style.setProperty('--cut-accent', skill.accent);
  cut.style.setProperty('--cut-tint', skill.tint);
  $('cutinIcon').textContent = skill.icon;
  $('cutinKicker').textContent = txt.kicker;
  $('cutinCaster').textContent = casterCritter.userData.name;
  $('cutinTitle').innerHTML = `<span>${esc(txt.name)}</span>`;
  $('cutinSub').textContent = `“${txt.sub}”`;

  // Đóng băng kịch tính + phóng cận cảnh + đọc to tên chiêu thức
  timeScale = 0.08;
  camPosT.set(casterCritter.position.x + 1.1, 4.4, casterCritter.position.z + 6.4);
  camLookT.set(casterCritter.position.x, 1.1, casterCritter.position.z);

  cut.classList.remove('out');
  cut.hidden = false;
  flashScreen();
  shakeMag = 0.5;
  sound.playSkillCutin();
  sound.speakSkill(txt.speak, L());

  // Dùng real-time timeout vì timeScale đang đóng băng gần bằng 0
  await new Promise(r => setTimeout(r, 1550));
  cut.classList.add('out');
  await new Promise(r => setTimeout(r, 260));
  cut.hidden = true;
  cut.classList.remove('out');
  timeScale = 1;
}

function pickRandomSkill() {
  const pool = ESCAPE_SKILLS.filter(s => s.id !== lastSkillId);
  const chosen = any(pool.length ? pool : ESCAPE_SKILLS);
  lastSkillId = chosen.id;
  return chosen;
}

function shouldRunEscapeSkill() {
  if (critters.length < 2) return false;
  if (state.skillMode === 'off') return false;
  if (state.skillMode === 'always') return true;
  // Chế độ mặc định ('auto'): 30% tỉ lệ bất ngờ kích hoạt tuyệt kỹ
  return cryptoRand() < 0.30;
}

// Động tác giả "Nhứ mồi" (Fake-Out) tạo bất ngờ trước khi bắt thật
async function runFakeOutMove(decoy) {
  const u = catcher.userData;
  const spot = new THREE.Vector3((Math.random() - 0.5) * 3.8, 0, (Math.random() - 0.5) * 1.8 + 0.3);
  decoy.userData.goal = spot;
  decoy.userData.oblivious = false;
  await until(() => !decoy.userData.goal, 1000);
  decoy.position.set(spot.x, 0, spot.z);
  decoy.userData.oblivious = true;

  setDramaSpotlight(true, spot);

  if (activeSceneId === 'ufo') {
    await moveCatcherTo(spot.x, spot.z, 5.6, 'tiptoe', 1500);
    setActionCam(spot);
    u.beamPowerT = 0.55; sound.playUfoBeam();
  } else if (activeSceneId === 'claw') {
    sound.playClawWhirr(); u.clawOpenT = 1;
    await moveCatcherTo(spot.x, spot.z, 5.4, 'tiptoe', 1500);
    setActionCam(spot);
    u.trapDownT = 0.55;
  } else {
    const st = standSpotFor(spot);
    await moveCatcherTo(st.x, st.z, 4.6, 'tiptoe', 1600);
    u.facing = Math.atan2(spot.x - catcher.position.x, spot.z - catcher.position.z);
    setActionCam(spot);
    if (activeSceneId === 'rice') {
      u.armPose = 'raise'; u.crouchT = 0.25;
      bambooTrap.userData.mode = 'raise';
    } else {
      u.armPose = 'dive'; u.crouchT = 0.35;
    }
  }

  decoy.userData.flinch = 1.6;
  sound.playAnimal(decoy.userData.kind, true);
  showBubble(decoy, t('fakeOutPanic'), 1150, true);
  await wait(620);

  sound.playFakeOut();
  u.headShake = 1.1;
  u.beamPowerT = 0; u.trapDownT = 0; u.crouchT = 0;
  u.armPose = activeSceneId === 'rice' ? 'carry' : 'grope';
  if (bambooTrap) bambooTrap.userData.mode = 'carry';
  showPopWord(catcher.position.clone().add(new THREE.Vector3(0, 3.2, 0)), 'FAKE!');
  showBubble(catcher, t('fakeOutSay'), 1150);
  await wait(780);

  decoy.userData.flinch = 0;
  decoy.userData.oblivious = false;
  decoy.userData.hop = true; decoy.userData.vy = 4.6;
  decoy.userData.vx = (decoy.position.x >= 0 ? 1 : -1) * 4.5;
  decoy.userData.vz = -2.2;
}

// Bắt 1 hoặc nhiều mục tiêu cùng lúc (có Action Cam & Multi-Catch)
async function performCatchOn(targetOrList, spot, slowMo = true) {
  const targets = Array.isArray(targetOrList) ? targetOrList : [targetOrList];
  const u = catcher.userData;
  const S = SCENES[activeSceneId];
  const offs = getTargetOffsets(targets.length);

  targets.forEach((tg, idx) => {
    tg.position.set(spot.x + offs[idx][0], 0, spot.z + offs[idx][1]);
    tg.userData.oblivious = true;
    tg.userData.flinch = 0;
  });

  setDramaSpotlight(true, spot);

  if (activeSceneId === 'ufo') {
    await moveCatcherTo(spot.x, spot.z, 5.4, 'tiptoe', 1600);
    setActionCam(spot);
    await wait(300);
    if (slowMo) timeScale = 0.45;
    u.beamPowerT = targets.length > 1 ? 1.55 : 1.25;
    sound.playUfoBeam();
    await wait(380);
    timeScale = 1;
    targets.forEach(tg => { tg.userData.caught = true; });
    u.heldList = [...targets];
    u.held = targets[0];
    sound.playAnimal(targets[0].userData.kind, true);
    showBubble(targets[0], any(S.critterPanic[L()]), 1000, true);
    await wait(520);
  } else if (activeSceneId === 'claw') {
    sound.playClawWhirr(); u.clawOpenT = targets.length > 1 ? 1.35 : 1;
    await moveCatcherTo(spot.x, spot.z, 5.2, 'tiptoe', 1600);
    setActionCam(spot);
    await wait(280);
    if (slowMo) timeScale = 0.5;
    u.trapDownT = 1;
    await wait(480);
    timeScale = 1; u.clawOpenT = targets.length > 1 ? 0.35 : 0.18; sound.playClawGrab();
    targets.forEach(tg => { tg.userData.caught = true; });
    u.heldList = [...targets];
    u.held = targets[0];
    showBubble(targets[0], any(S.critterPanic[L()]), 1000, true);
    await wait(220);
    u.trapDownT = 0.28; sound.playClawWhirr();
    await wait(480);
  } else if (activeSceneId === 'rice') {
    const st = standSpotFor(spot);
    await moveCatcherTo(st.x, st.z, 4.4, 'tiptoe', 1700);
    u.facing = Math.atan2(spot.x - catcher.position.x, spot.z - catcher.position.z);
    setActionCam(spot);
    u.armPose = 'raise'; u.crouchT = 0.2;
    bambooTrap.userData.mode = 'raise';
    bambooTrap.userData.scaleT = targets.length === 1 ? 1.0 : targets.length === 2 ? 1.32 : 1.52;
    await wait(340);

    if (slowMo) timeScale = 0.36;
    u.armPose = 'holdTrap'; u.crouchT = 0.6;
    sound.playZip();
    await tweenTrapTo(new THREE.Vector3(spot.x, 0, spot.z), 270, 1.35, 'grounded');
    timeScale = 1;

    sound.playThud(); shakeMag = 0.6;
    targets.forEach((tg, idx) => {
      tg.userData.trapped = true;
      tg.position.set(spot.x + offs[idx][0] * 0.72, 0, spot.z + offs[idx][1] * 0.72);
    });
    bambooTrap.userData.wobble = 1.0;
    sound.playAnimal(targets[0].userData.kind, true);
    showBubble(targets[0], any(S.critterPanic[L()]), 1000, true);
    burst3D(spot.clone().add(new THREE.Vector3(0, 0.7, 0)), 0xffffff, 18, { speed: 4.5, up: 5.5, life: 1.0, size: 0.14 });
    await wait(520);
  } else {
    const st = standSpotFor(spot);
    await moveCatcherTo(st.x, st.z, 4.6, 'tiptoe', 1700);
    u.facing = Math.atan2(spot.x - catcher.position.x, spot.z - catcher.position.z);
    setActionCam(spot);
    await wait(280);

    if (slowMo) timeScale = 0.38;
    u.armPose = 'dive'; u.tiltT = 0.68; u.crouchT = 0.65;
    sound.playZip();
    await wait(330);
    timeScale = 1;
    sound.playThud(); shakeMag = 0.58;
    targets.forEach(tg => { tg.userData.caught = true; });
    u.heldList = [...targets];
    u.held = targets[0];
    sound.playAnimal(targets[0].userData.kind, true);
    showBubble(targets[0], any(S.critterPanic[L()]), 1000, true);
    burst3D(spot.clone().add(new THREE.Vector3(0, 0.6, 0)), 0xffe45c, 22, { speed: 5, up: 6, life: 1.0 });
    await wait(440);
  }
}

async function executeEscapeSkill(skill, decoy, winners, trapSpot) {
  const u = catcher.userData;
  const baseSc = getBaseCritterScale();
  const primaryWinner = winners[0];

  if (skill.id === 'swap' && winners.length > 1) {
    skill = ESCAPE_SKILLS.find(s => s.id === 'rescue') || ESCAPE_SKILLS[1];
  }
  const txt = skill[L()];

  await playSkillCutIn(skill, decoy);

  camPosT.set(0, 9.6, 15.2);
  camLookT.set(0, 1.5, 0.4);

  if (skill.id === 'swap') {
    const pDecoy = decoy.position.clone();
    const pWinner = primaryWinner.position.clone();
    if (pDecoy.distanceTo(pWinner) < 2.2) {
      pWinner.set(pDecoy.x > 0 ? -5.2 : 5.2, 0, pDecoy.z > 0 ? -2.2 : 2.2);
      primaryWinner.position.copy(pWinner);
    }

    const portal1 = makeMagicPortal3D(skill.hex, 1.45);
    portal1.position.set(pDecoy.x, 0.1, pDecoy.z);
    const portal2 = makeMagicPortal3D(0x00e5ff, 1.45);
    portal2.position.set(pWinner.x, 0.1, pWinner.z);
    addTempFx(portal1, 1.5, (o, p) => { o.rotation.y += 0.25; o.scale.setScalar(1 + Math.sin(p * Math.PI) * 0.3); });
    addTempFx(portal2, 1.5, (o, p) => { o.rotation.y -= 0.25; o.scale.setScalar(1 + Math.sin(p * Math.PI) * 0.3); });

    const dist = pDecoy.distanceTo(pWinner);
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, dist, 10),
      new THREE.MeshBasicMaterial({ color: 0xc47ae6, transparent: true, opacity: 0.9 })
    );
    beam.position.copy(pDecoy).add(pWinner).multiplyScalar(0.5);
    beam.position.y += 1.0;
    beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), pWinner.clone().sub(pDecoy).normalize());
    addTempFx(beam, 0.65, (o, p) => { o.material.opacity = 1 - p; o.scale.set(1 + p * 1.4, 1, 1 + p * 1.4); });

    sound.playSwapZap();
    shakeMag = 0.6;
    burst3D(pDecoy.clone().add(new THREE.Vector3(0, 1, 0)), skill.hex, 22, { speed: 5.5, up: 6, life: 0.9 });
    burst3D(pWinner.clone().add(new THREE.Vector3(0, 1, 0)), 0x4fc3f7, 22, { speed: 5.5, up: 6, life: 0.9 });

    await wait(240);
    flashScreen();

    const wasTrapped = decoy.userData.trapped;
    const wasCaught = decoy.userData.caught;
    decoy.userData.trapped = false;
    decoy.userData.caught = false;
    decoy.userData.oblivious = false;
    decoy.position.set(pWinner.x, 0, pWinner.z);
    decoy.rotation.set(0, 0, 0);
    decoy.userData.hop = true; decoy.userData.vy = 5.2;

    primaryWinner.userData.goal = null;
    primaryWinner.userData.oblivious = false;
    primaryWinner.userData.trapped = wasTrapped;
    primaryWinner.userData.caught = wasCaught;
    primaryWinner.position.copy(pDecoy);
    if (u.held === decoy) { u.held = primaryWinner; u.heldList = [primaryWinner]; }
    if (bambooTrap && wasTrapped) {
      primaryWinner.position.set(trapSpot.x, 0, trapSpot.z);
      bambooTrap.userData.wobble = 1.2;
    }

    sound.playAnimal(primaryWinner.userData.kind, true);
    showPopWord(primaryWinner.position.clone().add(new THREE.Vector3(0, 2.5, 0)), 'SWAP!');
    showBubble(decoy, txt.escapeSay, 1600, true);
    showBubble(primaryWinner, txt.victimSay, 1700, true);
    await wait(950);
    return true;
  }

  const safeSpot = new THREE.Vector3(
    decoy.position.x > 0 ? -6.2 : 6.2,
    0,
    decoy.position.z > 0 ? -2.8 : 2.8
  );

  decoy.userData.trapped = false;
  decoy.userData.caught = false;
  decoy.userData.oblivious = false;
  if (u.held === decoy) { u.held = null; u.heldList = []; }

  if (skill.id === 'rescue') {
    const rescuer = pickDecoy([...winners, decoy]);
    const rStart = new THREE.Vector3(
      decoy.position.x > 0 ? -7.2 : 7.2,
      0,
      clamp(decoy.position.z + 1.2, -ARENA.z + 1, ARENA.z - 1)
    );
    rescuer.position.copy(rStart);
    rescuer.userData.oblivious = true;
    rescuer.userData.goal = null;
    sound.playRescueCharge();
    showBubble(rescuer, txt.rescuerSay, 1200, true);

    const hitPos = (activeSceneId === 'rice' || activeSceneId === 'tet')
      ? catcher.position.clone()
      : decoy.position.clone();
    for (let k = 1; k <= 12; k++) {
      const p = k / 12;
      rescuer.position.lerpVectors(rStart, hitPos, p);
      rescuer.position.y = Math.abs(Math.sin(p * Math.PI * 3)) * 0.45;
      rescuer.rotation.y = Math.atan2(-(hitPos.z - rStart.z), hitPos.x - rStart.x);
      if (k % 3 === 0) burst3D(rescuer.position.clone(), 0xffe45c, 4, { speed: 2.5, up: 2.5, life: 0.45, size: 0.1 });
      await wait(30);
    }

    sound.playBonk();
    shakeMag = 0.78;
    burst3D(hitPos.clone().add(new THREE.Vector3(0, 1.0, 0)), 0xef5350, 24, { speed: 6.5, up: 6.5, life: 0.95, size: 0.18 });
    showPopWord(hitPos.clone().add(new THREE.Vector3(0, 2.7, 0)), 'RESCUE!');
    if (bambooTrap) {
      tweenTrapTo(new THREE.Vector3(clamp(trapSpot.x + 2.8, -ARENA.x + 1, ARENA.x - 1), 0, trapSpot.z), 480, 3.6, 'aside');
    }
    u.dizzy = 1.5; u.tiltT = -0.55;

    decoy.userData.hop = true; decoy.userData.vy = 6.8;
    decoy.userData.vx = (safeSpot.x - decoy.position.x) * 1.25;
    decoy.userData.vz = (safeSpot.z - decoy.position.z) * 1.25;
    rescuer.userData.oblivious = false;
    rescuer.userData.hop = true; rescuer.userData.vy = 6.2;
    rescuer.userData.vx = (safeSpot.x - rescuer.position.x) * 1.1;
    rescuer.userData.vz = (safeSpot.z - rescuer.position.z + 1.0) * 1.1;
    showBubble(decoy, txt.escapeSay, 1450, true);
    await wait(520);
    u.tiltT = 0;
  } else if (skill.id === 'teleport') {
    const p1 = decoy.position.clone();
    const port1 = makeMagicPortal3D(0x4fc3f7, 1.35);
    port1.position.set(p1.x, 0.12, p1.z);
    addTempFx(port1, 1.2, (o, p) => { o.rotation.y += 0.3; o.scale.setScalar(1 + p * 0.5); });

    sound.playTeleport();
    burst3D(p1.clone().add(new THREE.Vector3(0, 0.8, 0)), 0x4fc3f7, 26, { speed: 6, up: 7, life: 0.9, size: 0.14 });
    decoy.visible = false;
    await wait(320);

    decoy.position.copy(safeSpot);
    decoy.rotation.set(0, 0, 0);
    decoy.visible = true;
    const port2 = makeMagicPortal3D(0x4fc3f7, 1.35);
    port2.position.set(safeSpot.x, 0.12, safeSpot.z);
    addTempFx(port2, 1.2, (o, p) => { o.rotation.y -= 0.3; o.scale.setScalar(1.3 - p * 0.6); });
    burst3D(safeSpot.clone().add(new THREE.Vector3(0, 0.8, 0)), 0x4fc3f7, 22, { speed: 5, up: 6, life: 0.9 });
    showPopWord(safeSpot.clone().add(new THREE.Vector3(0, 2.4, 0)), 'WARP!');
    showBubble(decoy, txt.escapeSay, 1400, true);
  } else if (skill.id === 'shrink') {
    sound.playShrink(true);
    const ring = makeMagicPortal3D(0x66bb6a, 1.25);
    ring.position.set(decoy.position.x, 0.15, decoy.position.z);
    addTempFx(ring, 0.8, (o, p) => { o.scale.setScalar(Math.max(0.15, 1.1 - p * 0.95)); o.rotation.y += 0.25; });

    for (let s = 0; s < 8; s++) {
      decoy.scale.setScalar(lerp(baseSc, baseSc * 0.28, (s + 1) / 8));
      await wait(35);
    }
    const startP = decoy.position.clone();
    for (let k = 1; k <= 12; k++) {
      const p = k / 12;
      decoy.position.lerpVectors(startP, safeSpot, p);
      decoy.position.y = Math.abs(Math.sin(p * Math.PI * 4)) * 0.22;
      decoy.rotation.y = Math.atan2(-(safeSpot.z - startP.z), safeSpot.x - startP.x);
      if (k % 3 === 0) burst3D(decoy.position.clone(), 0x66bb6a, 4, { speed: 2, up: 2, life: 0.4, size: 0.08 });
      await wait(32);
    }
    decoy.position.copy(safeSpot);
    sound.playShrink(false);
    sound.playBoing();
    for (let s = 0; s < 6; s++) {
      decoy.scale.setScalar(lerp(baseSc * 0.28, baseSc, (s + 1) / 6));
      await wait(35);
    }
    decoy.scale.setScalar(baseSc);
    showPopWord(safeSpot.clone().add(new THREE.Vector3(0, 2.3, 0)), 'TINY!');
    showBubble(decoy, txt.escapeSay, 1400, true);
  } else if (skill.id === 'substitute') {
    const p1 = decoy.position.clone();
    sound.playPoof();
    shakeMag = 0.45;
    burst3D(p1.clone().add(new THREE.Vector3(0, 0.8, 0)), 0xf5f5f5, 34, { speed: 5.5, up: 5.5, life: 1.0, size: 0.34, gravity: 2.5 });
    const log = makeSubstituteLog3D();
    log.position.set(p1.x, 0, p1.z);
    addTempFx(log, 2.6, (o, p) => {
      if (p < 0.15) o.scale.setScalar(p / 0.15);
      else if (p > 0.85) o.scale.setScalar((1 - p) / 0.15);
    });

    decoy.position.set(safeSpot.x, 4.5, safeSpot.z);
    decoy.rotation.set(0, 0, 0);
    decoy.userData.hop = true; decoy.userData.vy = -2;
    showPopWord(p1.clone().add(new THREE.Vector3(0, 2.5, 0)), 'POOF!');
    await wait(360);
    showBubble(decoy, txt.escapeSay, 1400, true);
  } else {
    const p1 = decoy.position.clone();
    sound.playGust();
    shakeMag = 0.8;
    for (let r = 0; r < 3; r++) {
      const vortex = makeMagicPortal3D(0x64b5f6, 1.1 + r * 0.45);
      vortex.position.set(p1.x, 0.4 + r * 0.7, p1.z);
      addTempFx(vortex, 1.1, (o, p) => {
        o.position.y += 0.12;
        o.rotation.y += 0.45;
        o.scale.setScalar(1 + p * 0.8);
      });
    }
    burst3D(p1.clone().add(new THREE.Vector3(0, 0.8, 0)), 0xe1f5fe, 28, { speed: 7.5, up: 8, life: 1.0, size: 0.22 });

    if (bambooTrap) {
      tweenTrapTo(new THREE.Vector3(clamp(p1.x + 2.8, -ARENA.x + 1, ARENA.x - 1), 0, p1.z), 550, 4.2, 'aside');
    }
    u.dizzy = 1.4;
    u.tiltT = -0.5;
    decoy.userData.hop = true;
    decoy.userData.vx = (safeSpot.x - p1.x) * 1.4;
    decoy.userData.vz = (safeSpot.z - p1.z) * 1.4;
    decoy.userData.vy = 7.2;
    showPopWord(p1.clone().add(new THREE.Vector3(0, 2.8, 0)), 'WHOOSH!');
    showBubble(decoy, txt.escapeSay, 1400, true);
    await wait(520);
    u.tiltT = 0;
  }

  u.crouchT = 0; u.tiltT = 0; u.beamPowerT = 0; u.trapDownT = 0;
  u.armPose = activeSceneId === 'rice' ? 'carry' : 'grope';
  showBubble(catcher, txt.catcherSay, 1200);
  sound.playVoice(activeSceneId, L(), 'miss0');
  await wait(780);
  if (bambooTrap) { bambooTrap.userData.mode = 'carry'; bambooTrap.userData.scaleT = 1.0; }
  await wait(240);
  return false;
}

async function startRound(secret) {
  if (hunting || !state.names.length || !$('win').hidden) return;
  sound.wake();
  ESCAPE_SKILLS.forEach(sk => sound.preloadTTS(sk[L()].speak, L()));
  syncCritters();

  const picks = pickWinners(secret, state.catchCount || 1);
  const winners = picks.map(p => critters[p.idx]).filter(Boolean);
  if (!winners.length) return;
  const primaryWinner = winners[0];

  hunting = true; skipping = false; speedUp = 1; timeScale = 1;
  setBusy(true);
  sendCommand('hunting');

  critters.forEach(c => { c.userData.swimming = false; c.userData.teasing = 0; c.userData.flinch = 0; });

  const S = SCENES[activeSceneId];
  const u = catcher.userData;
  u.peek = false; u.headShake = 0; u.heldList = []; u.held = null;
  u.armPose = activeSceneId === 'rice' ? 'carry' : 'grope';
  if (bambooTrap) { bambooTrap.userData.mode = 'carry'; bambooTrap.userData.scaleT = 1.0; }

  try {
    sound.setTension(0.25);
    sound.startMusic();
    showBubble(catcher, any(S.lines[L()].intro), 950);
    sound.playVoice(activeSceneId, L(), activeSceneId === 'ufo' || activeSceneId === 'claw' ? 'intro' : 'spin');
    u.spin = true; sound.playWhoosh();
    await wait(480);
    u.spin = false;
    showPopWord(new THREE.Vector3(0, 3.2, 0), S.pop[L()].run);
    critters.forEach((c, i) => {
      c.userData.fear = 1.0;
      if (i < 3) setTimeout(() => { if (!c.userData.caught) { showBubble(c, tr(S.call), 850, true); sound.playAnimal(c.userData.kind); } }, i * 170);
    });
    await wait(340);

    const moveCount = state.length === 'short' ? 1 : state.length === 'long' ? 4 : 2;
    for (let i = 0; i < moveCount && !skipping; i++) {
      sound.setTension(0.35 + i * 0.15);
      if (i % 2 === 0) await runMissMove(winners);
      else if (i === 1) await runGagMove();
      else await runSpinOrDash();
    }

    // ==================== HỒI KẾT ĐIỆN ẢNH: HOÀNG HÔN + SPOTLIGHT + FAKE-OUT + TUYỆT KỸ ====================
    skipping = false; speedUp = 1; $('skipBtn').hidden = true;
    sound.stopMusic();
    sound.setDrumroll(true);
    $('stageWrap').classList.add('cinema');
    $('captionBar').textContent = any(S.lines[L()].final);
    $('vignette').style.opacity = '0.82';
    showBubble(catcher, any(S.lines[L()].near), 1100);

    let winnerAlreadyCaught = false;
    const canPickDecoy = critters.length > winners.length;

    if (canPickDecoy && cryptoRand() < 0.45) {
      const fakeDecoy = pickDecoy(winners);
      if (fakeDecoy && !winners.includes(fakeDecoy)) {
        await runFakeOutMove(fakeDecoy);
      }
    }

    if (canPickDecoy && shouldRunEscapeSkill()) {
      const decoy = pickDecoy(winners);
      if (decoy && !winners.includes(decoy)) {
        const fakeSpot = new THREE.Vector3((Math.random() - 0.5) * 3.8, 0, (Math.random() - 0.5) * 1.8 + 0.3);
        decoy.userData.goal = fakeSpot;
        decoy.userData.oblivious = false;
        const winSpot = new THREE.Vector3(fakeSpot.x > 0 ? -4.8 : 4.8, 0, fakeSpot.z > 0 ? -1.8 : 1.8);
        primaryWinner.userData.goal = winSpot;
        await until(() => !decoy.userData.goal, 1100);
        decoy.position.set(fakeSpot.x, 0, fakeSpot.z);
        decoy.userData.oblivious = true;

        await performCatchOn(decoy, fakeSpot, true);

        sound.setDrumroll(false);
        const chosenSkill = pickRandomSkill();
        winnerAlreadyCaught = await executeEscapeSkill(chosenSkill, decoy, winners, fakeSpot);
        if (!winnerAlreadyCaught) {
          sound.setDrumroll(true);
          $('captionBar').textContent = L() === 'vi' ? 'Lần này không thoát được đâu!' : 'No escaping this time!';
        }
      }
    }
    skillRoundCount++;

    const finalSpot = winnerAlreadyCaught
      ? primaryWinner.position.clone()
      : new THREE.Vector3((Math.random() - 0.5) * 3.8, 0, (Math.random() - 0.5) * 1.8 + 0.4);

    if (!winnerAlreadyCaught) {
      const offs = getTargetOffsets(winners.length);
      winners.forEach((w, idx) => {
        w.userData.goal = new THREE.Vector3(finalSpot.x + offs[idx][0], 0, finalSpot.z + offs[idx][1]);
        w.userData.oblivious = false;
      });
      critters.forEach(c => {
        if (!winners.includes(c) && c.position.distanceTo(finalSpot) < 3.8) {
          c.userData.goal = new THREE.Vector3(c.position.x < finalSpot.x ? -6.6 : 6.6, 0, -3.2);
        }
      });
      await until(() => winners.every(w => !w.userData.goal), 1250);
      await performCatchOn(winners, finalSpot, true);
    }

    if (activeSceneId === 'rice') {
      u.peek = true;
      const asidePos = new THREE.Vector3(
        clamp(finalSpot.x + (finalSpot.x >= catcher.position.x ? 2.8 : -2.8), -ARENA.x + 1, ARENA.x - 1),
        0,
        clamp(finalSpot.z - 0.6, -ARENA.z + 1, ARENA.z - 1)
      );
      tweenTrapTo(asidePos, 360, 1.4, 'aside');
      await wait(160);
      winners.forEach(w => { w.userData.trapped = false; w.userData.caught = true; });
      u.heldList = [...winners];
      u.held = winners[0];
      u.crouchT = 0;
      u.armPose = 'trophy';
      u.facing = 0;
      camPosT.set(catcher.position.x, 4.7, catcher.position.z + (winners.length > 1 ? 8.6 : 7.8));
      camLookT.set(catcher.position.x, 2.35, catcher.position.z);
      await wait(240);
    } else if (activeSceneId === 'tet') {
      u.peek = true; u.tiltT = 0; u.crouchT = 0; u.armPose = 'trophy'; u.facing = 0;
      u.heldList = [...winners];
      u.held = winners[0];
      camPosT.set(catcher.position.x, 4.5, catcher.position.z + (winners.length > 1 ? 8.4 : 7.6));
      camLookT.set(catcher.position.x, 2.15, catcher.position.z);
      await wait(240);
    }

    sound.setDrumroll(false);
    sound.playPop();
    sound.playTada();
    sound.playVoice(activeSceneId, L(), 'got');
    flashScreen();
    setDramaSpotlight(false);
    $('stageWrap').classList.remove('cinema');
    $('vignette').style.opacity = '0';
    showPopWord(primaryWinner.position.clone().add(new THREE.Vector3(0, 2.5, 0)), S.pop[L()].got);
    showBubble(catcher, S.lines[L()].got, 1800);
    launchConfetti3D(primaryWinner.position);

    await wait(1000);
    finishRound(picks.map(p => critters[p.idx].userData.name), picks.some(p => p.chosen));
  } catch (err) {
    console.error(err);
    finishRound(winners.map(w => w.userData.name), picks.some(p => p.chosen));
  }
}

function finishRound(namesOrSingle, chosen) {
  const namesArr = Array.isArray(namesOrSingle) ? namesOrSingle : [namesOrSingle];
  const displayName = namesArr.join(' · ');

  hunting = false; skipping = false; timeScale = 1; speedUp = 1;
  sound.stopAll();
  setDramaSpotlight(false);
  $('stageWrap').classList.remove('cinema');
  $('vignette').style.opacity = '0';
  $('skillCutin').hidden = true;
  setBusy(false);

  lastWinners = [...namesArr];
  state.log.unshift({ name: displayName, chosen, at: Date.now() });
  state.log = state.log.slice(0, 40);
  pushState();
  renderDesk();
  sendCommand('result', { name: displayName });
  showWinCard(namesArr);
}

function releaseCaught(removeNames) {
  const u = catcher?.userData;
  const heldAll = u ? (u.heldList?.length ? u.heldList : (u.held ? [u.held] : [])) : [];
  if (u) { u.held = null; u.heldList = []; }
  heldAll.forEach(c => {
    c.userData.caught = false;
    c.userData.trapped = false;
    c.position.y = 0;
    c.rotation.set(0, 0, 0);
    if (!removeNames) {
      c.userData.hop = true;
      c.userData.vy = 5.5;
      c.userData.vx = (Math.random() - 0.5) * 6;
      c.userData.vz = (Math.random() - 0.5) * 6;
    }
  });
  if (u) {
    u.trapDownT = 0; u.beamPowerT = 0; u.clawOpenT = 0.3; u.dizzy = 0; u.tiltT = 0;
    u.crouchT = 0; u.peek = false; u.headShake = 0; u.armPose = activeSceneId === 'rice' ? 'carry' : 'grope';
    u.target = new THREE.Vector3(0, u.baseY, 0); u.speed = 4.2; u.mode = 'walk';
  }
  if (bambooTrap) { bambooTrap.userData.mode = 'carry'; bambooTrap.userData.scaleT = 1.0; }
  setDramaSpotlight(false);
  resetCamera();
  if (removeNames && lastWinners.length) {
    lastWinners.forEach(nm => {
      const idx = state.names.indexOf(nm);
      if (idx >= 0) state.names.splice(idx, 1);
    });
    pushState();
    renderDesk();
    syncCritters();
  }
  if (state.theme === 'random') {
    const others = SCENE_KEYS.filter(k => k !== activeSceneId);
    load3DScene(any(others));
  }
}

/* ==================== VÒNG LẶP CẬP NHẬT 60FPS ==================== */
let lastFrameTime = performance.now();
function animate(now) {
  requestAnimationFrame(animate);
  const realDt = Math.min(0.05, (now - lastFrameTime) / 1000);
  lastFrameTime = now;
  const dt = realDt * timeScale * speedUp;
  simClock += dt * 1000;

  if (timers.length) timers = timers.filter(x => { if (simClock >= x.at) { x.r(); return false; } return true; });
  if (conds.length) conds = conds.filter(c => { if (c.fn() || simClock >= c.at) { c.r(); return false; } return true; });

  if (!IS_REMOTE && renderer && catcher) {
    updateCatcher(dt);
    updateTrap(dt);
    updateCritters(dt);
    updateParticles(dt);
    updateEnvAnim(dt);
    updateCamera(realDt);
    renderer.render(threeScene, camera);
    updateOverlay2D();
  }
}

function updateCatcher(dt) {
  const u = catcher.userData;
  const p = u.parts;

  if (u.target) {
    const dx = u.target.x - catcher.position.x;
    const dz = u.target.z - catcher.position.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.16) {
      catcher.position.x = u.target.x;
      catcher.position.z = u.target.z;
      u.target = null;
      u.mode = 'idle';
    } else {
      const step = Math.min(dist, u.speed * dt);
      catcher.position.x += (dx / dist) * step;
      catcher.position.z += (dz / dist) * step;
      u.facing = Math.atan2(dx, dz);
      u.phase += step * (u.mode === 'tiptoe' ? 2.6 : 3.4);
      if ((activeSceneId === 'rice' || activeSceneId === 'tet') && Math.random() < dt * 4) sound.playStep(u.mode === 'tiptoe');
    }
  }

  u.tilt = lerp(u.tilt, u.tiltT, Math.min(1, dt * 8));
  u.crouch = lerp(u.crouch, u.crouchT, Math.min(1, dt * 10));
  u.trapDown = lerp(u.trapDown, u.trapDownT, Math.min(1, dt * 11));
  u.clawOpen = lerp(u.clawOpen, u.clawOpenT, Math.min(1, dt * 10));
  u.beamPower = lerp(u.beamPower, u.beamPowerT, Math.min(1, dt * 7));
  u.dizzy = Math.max(0, u.dizzy - dt);
  u.headShake = Math.max(0, (u.headShake || 0) - dt);

  if (activeSceneId === 'rice' || activeSceneId === 'tet') {
    if (u.spin) catcher.rotation.y += dt * 15;
    else catcher.rotation.y = lerpAngle(catcher.rotation.y, u.facing, Math.min(1, dt * 10));

    const moving = !!u.target;
    const swing = moving ? Math.sin(u.phase) * 0.72 : 0;
    p.legL.rotation.x = swing;
    p.legR.rotation.x = -swing;
    const baseBob = moving ? Math.abs(Math.cos(u.phase)) * 0.16 : Math.sin(simClock * 0.003) * 0.035;
    p.bodyGrp.position.y = baseBob - u.crouch * 0.32;
    p.bodyGrp.rotation.x = u.tilt + (u.mode === 'dash' ? 0.2 : 0) + u.crouch * 0.24;

    if (p.head) p.head.rotation.y = u.headShake > 0 ? Math.sin(simClock * 0.032) * 0.55 * Math.min(1, u.headShake) : lerp(p.head.rotation.y, 0, Math.min(1, dt * 10));
    // Kéo khăn bịt mắt lên trán khi khoe chiến lợi phẩm
    if (p.bandGrp) {
      p.bandGrp.position.y = lerp(p.bandGrp.position.y, u.peek ? 0.18 : 0, Math.min(1, dt * 10));
    }
    if (p.tailL && p.tailR) {
      const flutter = Math.sin(simClock * 0.018) * (moving ? 0.45 : 0.16);
      p.tailL.rotation.x = flutter + (moving ? 0.45 : 0.1);
      p.tailR.rotation.x = -flutter + (moving ? 0.45 : 0.1);
    }

    // Tư thế cánh tay tự nhiên theo ngữ cảnh
    let armLx = -1.1, armRx = -1.1, armLz = 0.08, armRz = -0.08;
    if (u.armPose === 'carry') {
      armLx = -0.95; armRx = -0.95; armLz = 0.22; armRz = -0.22;
    } else if (u.armPose === 'raise') {
      armLx = -2.35; armRx = -2.35; armLz = 0.28; armRz = -0.28;
    } else if (u.armPose === 'holdTrap') {
      armLx = -1.35; armRx = -1.35; armLz = 0.12; armRz = -0.12;
    } else if (u.armPose === 'trophy') {
      armLx = -2.65; armRx = -2.65; armLz = 0.18; armRz = -0.18;
    } else if (u.armPose === 'dive') {
      armLx = -1.85; armRx = -1.85; armLz = 0.15; armRz = -0.15;
    } else {
      const wig = Math.sin(simClock * 0.008) * 0.18;
      armLx = -1.25 + wig; armRx = -1.25 - wig;
    }
    p.armL.rotation.x = lerp(p.armL.rotation.x, armLx, Math.min(1, dt * 12));
    p.armR.rotation.x = lerp(p.armR.rotation.x, armRx, Math.min(1, dt * 12));
    p.armL.rotation.z = lerp(p.armL.rotation.z, armLz, Math.min(1, dt * 12));
    p.armR.rotation.z = lerp(p.armR.rotation.z, armRz, Math.min(1, dt * 12));

    p.dizzyGrp.visible = u.dizzy > 0;
    if (u.dizzy > 0) p.dizzyGrp.rotation.y += dt * 6;

    const heldArr = u.heldList?.length ? u.heldList : (u.held ? [u.held] : []);
    if (heldArr.length) {
      const sc = (activeSceneId === 'tet' ? 0.88 : 1.06) * u.scaleMult;
      const right = new THREE.Vector3(1, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), catcher.rotation.y);
      heldArr.forEach((hObj, idx) => {
        const spread = heldArr.length === 1 ? 0 : (idx - (heldArr.length - 1) / 2) * 1.08;
        if (u.armPose === 'trophy') {
          const fwd = new THREE.Vector3(0, 0, 0.52 * sc).applyAxisAngle(new THREE.Vector3(0, 1, 0), catcher.rotation.y);
          hObj.position.set(
            catcher.position.x + fwd.x + right.x * spread,
            (3.25 + Math.sin(simClock * 0.01 + idx) * 0.1) * sc,
            catcher.position.z + fwd.z + right.z * spread
          );
          hObj.rotation.y = catcher.rotation.y - Math.PI / 2;
          hObj.rotation.z = Math.sin(simClock * 0.025 + idx) * 0.12;
        } else {
          const fwd = new THREE.Vector3(0, 0, 1.35 * sc).applyAxisAngle(new THREE.Vector3(0, 1, 0), catcher.rotation.y);
          hObj.position.set(catcher.position.x + fwd.x + right.x * spread * 0.7, 0.35, catcher.position.z + fwd.z + right.z * spread * 0.7);
        }
      });
    }
  } else if (activeSceneId === 'ufo') {
    catcher.position.y = 6.8 + Math.sin(simClock * 0.003) * 0.24;
    p.saucer.rotation.y += dt * 1.4;
    p.saucer.rotation.z = Math.sin(simClock * 0.002) * 0.08;
    p.leds.forEach((led, i) => {
      const on = Math.floor(simClock * 0.008 + i) % 3 === 0;
      led.material.emissiveIntensity = on ? 1.6 : 0.2;
    });
    beamMesh.material.opacity = clamp(u.beamPower * 0.36, 0, 0.52);
    beamMesh.scale.set(u.beamPower > 1.3 ? 2.4 : 1, 1, u.beamPower > 1.3 ? 2.4 : 1);
    accentLight.position.set(catcher.position.x, 4.5, catcher.position.z);
    accentLight.intensity = 1.2 + u.beamPower * 2.8;

    beamRings.forEach((ring, i) => {
      const k = ((simClock * 0.0014 + i / beamRings.length) % 1);
      ring.position.y = lerp(-6.5, -0.6, k);
      const s = lerp(1.45, 0.55, k) * (u.beamPower > 1.3 ? 2.2 : 1);
      ring.scale.setScalar(s);
      ring.material.opacity = u.beamPower > 0.08 ? Math.sin(k * Math.PI) * 0.75 : 0;
    });

    const ufoHeld = u.heldList?.length ? u.heldList : (u.held ? [u.held] : []);
    ufoHeld.forEach((hObj, idx) => {
      const ang = simClock * 0.003 + (idx / Math.max(1, ufoHeld.length)) * Math.PI * 2;
      const rad = ufoHeld.length > 1 ? 0.92 : 0;
      hObj.position.x = lerp(hObj.position.x, catcher.position.x + Math.cos(ang) * rad, Math.min(1, dt * 8));
      hObj.position.z = lerp(hObj.position.z, catcher.position.z + Math.sin(ang) * rad, Math.min(1, dt * 8));
      hObj.position.y = lerp(hObj.position.y, 4.0 - idx * 0.25, Math.min(1, dt * 4.5));
      hObj.rotation.y += dt * 3.8;
      hObj.rotation.z = Math.sin(simClock * 0.006 + idx) * 0.32;
    });
  } else if (activeSceneId === 'claw') {
    const dropLen = lerp(1.2, 6.75, u.trapDown);
    p.cable.scale.y = dropLen;
    p.cable.position.y = 1.4 - dropLen / 2;
    p.headGrp.position.y = 1.4 - dropLen;
    p.prongs.forEach(arm => { arm.rotation.z = lerp(-0.14, 0.58, u.clawOpen); });

    const clawHeld = u.heldList?.length ? u.heldList : (u.held ? [u.held] : []);
    const clawOffs = getTargetOffsets(clawHeld.length);
    clawHeld.forEach((hObj, idx) => {
      hObj.position.set(
        catcher.position.x + clawOffs[idx][0] * 0.62,
        catcher.position.y + p.headGrp.position.y - 1.72,
        catcher.position.z + clawOffs[idx][1] * 0.62
      );
      hObj.rotation.z = Math.sin(simClock * 0.009 + idx) * 0.14;
    });
  }
}

/* ==================== CẬP NHẬT NƠM TRE ĐỘC LẬP ==================== */
function updateTrap(dt) {
  if (!bambooTrap || !catcher) return;
  const td = bambooTrap.userData;
  const sc = catcher.userData.scaleMult || 1;
  const fwd = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), catcher.rotation.y);

  td.wobble = Math.max(0, td.wobble - dt * 1.1);
  const curS = lerp(bambooTrap.scale.x, td.scaleT || 1, Math.min(1, dt * 10));
  bambooTrap.scale.set(curS, Math.min(1.22, curS), curS);

  if (td.mode === 'carry') {
    // Nơm cầm phía trước hông Bác Ba, hơi nhấc khỏi đất
    const target = catcher.position.clone().add(fwd.clone().multiplyScalar(1.45 * sc));
    target.y = 0.62 * sc + Math.abs(Math.sin(catcher.userData.phase)) * 0.12;
    bambooTrap.position.lerp(target, Math.min(1, dt * 14));
    bambooTrap.rotation.x = lerp(bambooTrap.rotation.x, 0.12, Math.min(1, dt * 10));
    bambooTrap.rotation.z = lerp(bambooTrap.rotation.z, 0, Math.min(1, dt * 10));
    bambooTrap.rotation.y = catcher.rotation.y;
  } else if (td.mode === 'raise') {
    // Giơ cao ngang đầu, giữ thẳng đứng chuẩn bị úp
    const target = catcher.position.clone().add(fwd.clone().multiplyScalar(1.55 * sc));
    target.y = 1.95 * sc;
    bambooTrap.position.lerp(target, Math.min(1, dt * 14));
    bambooTrap.rotation.x = lerp(bambooTrap.rotation.x, 0, Math.min(1, dt * 14));
    bambooTrap.rotation.z = lerp(bambooTrap.rotation.z, 0, Math.min(1, dt * 14));
  } else if (td.mode === 'tween' && td.tw) {
    const tw = td.tw;
    const p = clamp((simClock - tw.t0) / tw.dur, 0, 1);
    const e = tw.finalMode === 'grounded' ? easeIn(p) : easeOut(p);
    bambooTrap.position.lerpVectors(tw.from, tw.to, e);
    bambooTrap.position.y += Math.sin(Math.PI * p) * tw.arc;
    // Luôn xoay về thẳng đứng hoàn toàn (0, 0) khi đáp đất!
    bambooTrap.rotation.x = lerp(tw.fromRot.x, 0, e);
    bambooTrap.rotation.z = lerp(tw.fromRot.z, 0, e);
    if (p >= 1) {
      bambooTrap.position.copy(tw.to);
      bambooTrap.rotation.set(0, bambooTrap.rotation.y, 0);
      td.mode = tw.finalMode;
      const done = tw.resolve;
      td.tw = null;
      done();
    }
  } else if (td.mode === 'grounded' || td.mode === 'aside') {
    // Đứng thẳng trên đất; nếu có vịt giãy bên trong thì rung lắc nhẹ quanh tâm đáy
    bambooTrap.position.y = 0;
    bambooTrap.rotation.x = td.wobble > 0 ? Math.sin(simClock * 0.055) * 0.07 * td.wobble : 0;
    bambooTrap.rotation.z = td.wobble > 0 ? Math.cos(simClock * 0.068) * 0.07 * td.wobble : 0;
  }
}

function updateCritters(dt) {
  critters.forEach(c => {
    const u = c.userData;
    u.fear = Math.max(0, u.fear - dt);
    u.alert = Math.max(0, u.alert - dt);
    if (u.flinch > 0) {
      u.flinch = Math.max(0, u.flinch - dt);
      const baseS = getBaseCritterScale();
      c.scale.set(baseS * 1.12, baseS * 0.68, baseS * 1.12);
      c.rotation.z = Math.sin(simClock * 0.055) * 0.14;
      return;
    } else if (!u.caught && !u.trapped && Math.abs(c.scale.y - c.scale.x) > 0.04) {
      const baseS = getBaseCritterScale();
      c.scale.lerp(new THREE.Vector3(baseS, baseS, baseS), Math.min(1, dt * 10));
      c.rotation.z = lerp(c.rotation.z, 0, Math.min(1, dt * 10));
    }
    if (u.swimming && !hunting && activeSceneId === 'rice') {
      u.rippleTimer -= dt;
      if (u.rippleTimer <= 0) {
        u.rippleTimer = 0.72 + Math.random() * 0.4;
        const rip = makeWaterRipple3D(0.45);
        rip.position.set(c.position.x, 0.15, c.position.z);
        addTempFx(rip, 1.0, (o, p) => { o.scale.setScalar(1 + p * 2.4); o.material.opacity = (1 - p) * 0.68; });
      }
    }

    if (u.caught || u.trapped) {
      if (u.wings) {
        const fl = Math.sin(simClock * 0.045) * 0.85;
        u.wings[0].rotation.x = fl;
        u.wings[1].rotation.x = -fl;
      }
      if (u.trapped) {
        c.rotation.y += dt * 7;
        c.position.y = Math.abs(Math.sin(simClock * 0.03)) * 0.14;
      }
      return;
    }

    if (u.wings) {
      const fl = u.hop ? Math.sin(simClock * 0.04) * 0.75 : 0;
      u.wings[0].rotation.x = lerp(u.wings[0].rotation.x, fl, Math.min(1, dt * 12));
      u.wings[1].rotation.x = lerp(u.wings[1].rotation.x, -fl, Math.min(1, dt * 12));
    }

    if (u.hop) {
      c.position.x += u.vx * dt;
      c.position.z += u.vz * dt;
      u.vy -= 18 * dt;
      c.position.y += u.vy * dt;
      if (c.position.y <= 0) {
        c.position.y = 0; u.vy = 0; u.hop = false; u.vx *= 0.4; u.vz *= 0.4;
      }
    } else if (u.goal) {
      const dx = u.goal.x - c.position.x, dz = u.goal.z - c.position.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.2) u.goal = null;
      else {
        c.position.x += (dx / d) * 4.8 * dt;
        c.position.z += (dz / d) * 4.8 * dt;
        c.rotation.y = Math.atan2(-dz, dx);
        u.ph += dt * 11;
      }
    } else if (!u.oblivious) {
      const distCat = Math.hypot(c.position.x - catcher.position.x, c.position.z - catcher.position.z);
      let wx = 0, wz = 0, sp = 0;
      if (hunting && (u.fear > 0 || distCat < 3.6)) {
        const dx = c.position.x - catcher.position.x, dz = c.position.z - catcher.position.z;
        const dd = Math.hypot(dx, dz) || 1;
        wx = dx / dd; wz = dz / dd; sp = u.fear > 0 ? 4.8 : 3.2;
      } else {
        if (u.rest > 0) u.rest -= dt;
        else {
          const dx = u.tx - c.position.x, dz = u.tz - c.position.z;
          const dd = Math.hypot(dx, dz);
          if (dd < 0.35) {
            u.rest = 0.6 + Math.random() * 2.2;
            const np = randomArenaSpot();
            u.tx = np.x; u.tz = np.z;
          } else { wx = dx / dd; wz = dz / dd; sp = 1.4; }
        }
      }
      u.vx = lerp(u.vx, wx * sp, Math.min(1, dt * 6));
      u.vz = lerp(u.vz, wz * sp, Math.min(1, dt * 6));
      c.position.x += u.vx * dt;
      c.position.z += u.vz * dt;
      const spd = Math.hypot(u.vx, u.vz);
      if (spd > 0.2) {
        c.rotation.y = Math.atan2(-u.vz, u.vx);
        u.ph += spd * dt * 3.5;
        c.position.y = Math.abs(Math.sin(u.ph)) * 0.14;
      }
    }

    for (const o of critters) {
      if (o === c || o.userData.caught || o.userData.trapped) continue;
      const dx = c.position.x - o.position.x, dz = c.position.z - o.position.z;
      const dd = Math.hypot(dx, dz);
      if (dd < 1.38 && dd > 0.01) {
        c.position.x += (dx / dd) * (1.38 - dd) * 0.12;
        c.position.z += (dz / dd) * (1.38 - dd) * 0.12;
      }
    }

    // Tránh đè vào chú trâu / cây mai
    if (sceneProp) {
      const dx = c.position.x - sceneProp.position.x, dz = c.position.z - sceneProp.position.z;
      const dd = Math.hypot(dx, dz);
      if (dd < 2.2 && dd > 0.01) {
        c.position.x += (dx / dd) * (2.2 - dd) * 0.2;
        c.position.z += (dz / dd) * (2.2 - dd) * 0.2;
      }
    }

    c.position.x = clamp(c.position.x, -ARENA.x, ARENA.x);
    c.position.z = clamp(c.position.z, -ARENA.z, ARENA.z);
  });
}

function updateParticles(dt) {
  particles3D = particles3D.filter(m => {
    const u = m.userData;
    u.life += dt;
    if (u.life >= u.max) { fxGroup.remove(m); return false; }
    u.vy -= u.gravity * dt;
    m.position.x += u.vx * dt;
    m.position.y = Math.max(0.05, m.position.y + u.vy * dt);
    m.position.z += u.vz * dt;
    m.rotation.x += u.rot * dt;
    m.rotation.y += u.rot * dt;
    m.scale.setScalar(Math.max(0.01, 1 - u.life / u.max));
    return true;
  });


  tempFxObjects = tempFxObjects.filter(item => {
    item.life += dt;
    if (item.life >= item.max) {
      fxGroup.remove(item.obj);
      return false;
    }
    if (item.update) item.update(item.obj, item.life / item.max, dt);
    return true;
  });

  confetti3D = confetti3D.filter(m => {
    const u = m.userData;
    u.life += dt;
    if (u.life >= u.max) { fxGroup.remove(m); return false; }
    u.vy -= 9.5 * dt;
    u.vx *= 0.99; u.vz *= 0.99;
    m.position.x += u.vx * dt;
    m.position.y += u.vy * dt;
    m.position.z += u.vz * dt;
    m.rotation.x += u.rx * dt;
    m.rotation.y += u.ry * dt;
    return m.position.y > -1;
  });
}

function updateEnvAnim(dt) {
  if (sceneProp) {
    if (sceneProp.userData.shake > 0) {
      sceneProp.userData.shake = Math.max(0, sceneProp.userData.shake - dt * 1.5);
      const s = sceneProp.userData.shake;
      sceneProp.position.x = sceneProp.userData.basePos.x + Math.sin(simClock * 0.05) * s * 0.25;
    }
    if (sceneProp.userData.headGrp) {
      sceneProp.userData.headGrp.rotation.z = Math.sin(simClock * 0.0018) * 0.08;
    }
    if (sceneProp.userData.tail) {
      sceneProp.userData.tail.rotation.y = Math.sin(simClock * 0.004) * 0.22;
    }
  }
  if (!envAnim) return;
  if (envAnim.waterTex) {
    envAnim.waterTex.offset.x = (envAnim.waterTex.offset.x + dt * 0.04) % 1;
    envAnim.waterTex.offset.y = (envAnim.waterTex.offset.y + dt * 0.025) % 1;
  }
  envAnim.clouds.forEach((cl, i) => {
    cl.position.x += dt * (0.28 + i * 0.08);
    if (cl.position.x > 18) cl.position.x = -18;
  });
  if (envAnim.kite) {
    envAnim.kite.position.x = -4.5 + Math.sin(simClock * 0.0012) * 1.1;
    envAnim.kite.position.y = 7.2 + Math.cos(simClock * 0.0017) * 0.45;
    envAnim.kite.rotation.z = Math.sin(simClock * 0.002) * 0.22;
  }
  envAnim.clumps.forEach(c => {
    c.obj.rotation.z = Math.sin(simClock * 0.002 + c.phase) * 0.06;
  });
  envAnim.lanterns.forEach(l => {
    l.obj.rotation.z = Math.sin(simClock * 0.0022 + l.phase) * 0.1;
  });

  // 1. Hiệu ứng Hoàng hôn kịch tính & Đèn Spotlight sân khấu ở hồi kết
  dramaMood = lerp(dramaMood, dramaMoodT, Math.min(1, dt * 2.8));
  if (dramaMood > 0.005) {
    const duskBg = activeSceneId === 'ufo' || activeSceneId === 'claw'
      ? new THREE.Color(0x07081a)
      : new THREE.Color(0xd98752);
    const duskFog = activeSceneId === 'ufo' || activeSceneId === 'claw'
      ? new THREE.Color(0x0b0e28)
      : new THREE.Color(0xe69f68);
    if (threeScene.background) threeScene.background.lerpColors(envBaseColors.bg, duskBg, dramaMood * 0.82);
    if (threeScene.fog) threeScene.fog.color.lerpColors(envBaseColors.fog, duskFog, dramaMood * 0.82);
    hemiLight.intensity = lerp(envBaseColors.hemiI, envBaseColors.hemiI * 0.45, dramaMood);
    dirLight.intensity = lerp(envBaseColors.dirI, envBaseColors.dirI * 0.55, dramaMood);
    if (dramaSpot) dramaSpot.intensity = dramaMood * 6.5;
    if (spotlightCone) {
      spotlightCone.userData.cone.material.opacity = dramaMood * 0.19;
      spotlightCone.userData.pool.material.opacity = dramaMood * 0.24;
    }
  } else {
    if (dramaSpot) dramaSpot.intensity = 0;
    if (spotlightCone) {
      spotlightCone.userData.cone.material.opacity = 0;
      spotlightCone.userData.pool.material.opacity = 0;
    }
  }

  // 2. Tương tác tự nhiên lúc chờ (Idle Life)
  if (!hunting && critters.length) {
    if (activeSceneId === 'rice' && sceneProp) {
      idleBreathTimer -= dt;
      if (idleBreathTimer <= 0) {
        idleBreathTimer = 3.2 + Math.random() * 2.4;
        const nosePos = sceneProp.position.clone().add(new THREE.Vector3(2.15, 1.32, -0.45));
        burst3D(nosePos, 0xffffff, 4, { speed: 0.75, up: 1.2, life: 0.85, size: 0.11, gravity: -0.6 });
      }
      idlePondTimer -= dt;
      if (idlePondTimer <= 0) {
        idlePondTimer = 4.5 + Math.random() * 3.0;
        const swimmers = critters.filter(c => c.userData.swimming);
        if (swimmers.length < 2) {
          const cand = any(critters.filter(c => !c.userData.swimming));
          if (cand) {
            cand.userData.swimming = true;
            const a = Math.random() * Math.PI * 2;
            const r = 0.6 + Math.random() * 1.6;
            cand.userData.tx = 5.6 + Math.cos(a) * r;
            cand.userData.tz = 1.2 + Math.sin(a) * r;
            cand.userData.rest = 0;
          }
        } else {
          const leave = swimmers[0];
          leave.userData.swimming = false;
          const np = randomArenaSpot();
          leave.userData.tx = np.x; leave.userData.tz = np.z;
          leave.userData.rest = 0;
        }
      }
    }

    if (activeSceneId === 'rice' || activeSceneId === 'tet') {
      idleTeaseTimer -= dt;
      if (idleTeaseTimer <= 0) {
        idleTeaseTimer = 5.5 + Math.random() * 4.0;
        const teaser = any(critters.filter(c => !c.userData.swimming));
        if (teaser && catcher) {
          const back = new THREE.Vector3(0, 0, -2.0).applyAxisAngle(new THREE.Vector3(0, 1, 0), catcher.rotation.y);
          teaser.userData.tx = clamp(catcher.position.x + back.x, -ARENA.x + 1, ARENA.x - 1);
          teaser.userData.tz = clamp(catcher.position.z + back.z, -ARENA.z + 1, ARENA.z - 1);
          teaser.userData.rest = 0;
          if (teaser.position.distanceTo(catcher.position) < 3.6) {
            teaser.userData.hop = true; teaser.userData.vy = 3.8;
            showBubble(teaser, any(STR[L()].teaseLines), 1300, true);
          }
        }
      }
    }
  }
}

function updateCamera(rdt) {
  shakeMag = Math.max(0, shakeMag - rdt * 2.2);
  const px = hunting ? 0 : mouseParallax.x;
  const py = hunting ? 0 : mouseParallax.y;
  const targetPos = camPosT.clone().add(new THREE.Vector3(px, -py, 0));

  camPos.lerp(targetPos, Math.min(1, rdt * 4.2));
  camLook.lerp(camLookT, Math.min(1, rdt * 4.8));

  camera.position.copy(camPos);
  if (shakeMag > 0.01) {
    camera.position.x += (Math.random() - 0.5) * shakeMag;
    camera.position.y += (Math.random() - 0.5) * shakeMag;
  }
  camera.lookAt(camLook);
}

function updateOverlay2D() {
  const wrap = $('stageWrap');
  const w = wrap.clientWidth, h = wrap.clientHeight;
  if (!w || !h) return;

  const boxes = [];
  critters.forEach(c => {
    const u = c.userData;
    const yH = u.trapped ? 2.4 : u.caught ? 2.1 : (u.kind === 'plush' ? 2.1 : 1.85);
    const p = projectToScreen(c.position.clone().add(new THREE.Vector3(0, yH, 0)));
    const hl = u.caught || u.trapped;
    u.tagEl.classList.toggle('hl', hl);
    u.tagEl.classList.toggle('alert', u.alert > 0 && !hl);
    boxes.push({ el: u.tagEl, x: p.x, y: p.y, hl });
  });
  boxes.sort((a, b) => b.y - a.y);
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      if (Math.abs(boxes[i].x - boxes[j].x) < 78 && Math.abs(boxes[i].y - boxes[j].y) < 24) {
        if (boxes[i].hl) boxes[j].y -= 26; else boxes[i].y += 14;
      }
    }
  }
  boxes.forEach(b => {
    b.el.style.left = clamp(b.x, 42, w - 42) + 'px';
    b.el.style.top = clamp(b.y, 32, h - 14) + 'px';
  });

  activeBubbles = activeBubbles.filter(b => {
    if (simClock > b.until) { b.el.remove(); return false; }
    const p = projectToScreen(b.obj.position.clone().add(new THREE.Vector3(0, b.yOff, 0)));
    b.el.style.left = clamp(p.x, 95, w - 95) + 'px';
    b.el.style.top = clamp(p.y, 48, h - 24) + 'px';
    return true;
  });
}

/* ==================== GIAO DIỆN BÀN GIÁO VIÊN & ĐIỀU KHIỂN ==================== */
function buildScenePicker() {
  const pill = id => `<label><input type="radio" name="scene" value="${id}"><span>${SCENES[id].icon} ${esc(tr(SCENES[id].name))}</span></label>`;
  $('scenePicker').innerHTML =
    `<div class="scene-group"><span class="sg-label">${esc(t('people'))}</span>${['rice', 'tet'].map(pill).join('')}</div>` +
    `<div class="scene-group chaos-group"><span class="sg-label">${esc(t('chaos'))}</span>${['ufo', 'claw'].map(pill).join('')}</div>` +
    `<div class="scene-group"><label class="surprise"><input type="radio" name="scene" value="random"><span>🎲 ${esc(t('surprise'))}</span></label></div>`;

  document.querySelectorAll('input[name="scene"]').forEach(r => {
    r.addEventListener('change', () => {
      if (!r.checked || hunting) return;
      state.theme = r.value;
      pushState();
      if (!IS_REMOTE) load3DScene(r.value === 'random' ? any(SCENE_KEYS) : r.value);
    });
  });
}

function applyLang() {
  document.documentElement.lang = L();
  document.querySelectorAll('[data-t]').forEach(el => { el.textContent = t(el.dataset.t); });
  $('cueText').innerHTML = t('cue');
  $('tipsList').innerHTML = t('tips');
  document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === L() ? 'true' : 'false'));
  buildScenePicker();
  renderDesk();
  if (!IS_REMOTE && SCENES[activeSceneId]) { $('goBtn').textContent = tr(SCENES[activeSceneId].go); sound.prepScene(activeSceneId, L()); ESCAPE_SKILLS.forEach(sk => sound.preloadTTS(sk[L()].speak, L())); }
}

function renderDesk() {
  if (document.activeElement !== $('names')) $('names').value = state.names.join('\n');
  if (document.activeElement !== $('title')) $('title').textContent = state.title || t('defaultTitle');
  $('count').textContent = `(${state.names.length})`;
  $('dropWinner').checked = !!state.dropWinner;
  $('soundBtn').setAttribute('aria-pressed', state.sound ? 'true' : 'false');
  const skOn = (state.skillMode || 'auto') !== 'off';
  const skBtn = $('skillToggleBtn');
  if (skBtn) {
    skBtn.setAttribute('aria-pressed', skOn ? 'true' : 'false');
    skBtn.textContent = skOn ? t('skillBtnOn') : t('skillBtnOff');
  }

  const lenRadio = document.querySelector(`input[name="len"][value="${state.length}"]`);
  if (lenRadio) lenRadio.checked = true;
  const skRadio = document.querySelector(`input[name="skillMode"][value="${state.skillMode || 'auto'}"]`);
  if (skRadio) skRadio.checked = true;
  const ccVal = String(state.catchCount || 1);
  const ccRadio = document.querySelector(`input[name="catchCount"][value="${ccVal}"]`);
  if (ccRadio) ccRadio.checked = true;
  document.querySelectorAll('.catch-count-pill button').forEach(b => b.setAttribute('aria-pressed', b.dataset.catch === ccVal ? 'true' : 'false'));
  const scRadio = document.querySelector(`input[name="scene"][value="${state.theme}"]`);
  if (scRadio) scRadio.checked = true;

  const app = state.appearance || {};
  const outRadio = document.querySelector(`input[name="outfit"][value="${app.outfit || 'classic'}"]`);
  if (outRadio) outRadio.checked = true;
  const accRadio = document.querySelector(`input[name="accessory"][value="${app.accessory || 'default'}"]`);
  if (accRadio) accRadio.checked = true;
  const scCharRadio = document.querySelector(`input[name="charScale"][value="${app.scale || 'normal'}"]`);
  if (scCharRadio) scCharRadio.checked = true;
  const flRadio = document.querySelector(`input[name="flockStyle"][value="${app.flockStyle || 'natural'}"]`);
  if (flRadio) flRadio.checked = true;

  renderChips();
  renderLog();
  renderLists();
  if (IS_REMOTE && state.log[0]) $('remoteLast').textContent = state.log[0].name;
}

function renderChips() {
  const box = $('chips');
  box.innerHTML = '';
  if (!state.names.length) {
    box.innerHTML = `<span class="hint">${esc(t('addFirst'))}</span>`;
  }
  state.names.forEach(name => {
    const b = document.createElement('button');
    b.type = 'button';
    const pos = state.next.indexOf(name);
    b.className = 'pick' + (pos >= 0 ? ' on' : '');
    b.innerHTML = (pos >= 0 ? `<span class="n">${pos + 1}</span>` : '') + esc(name);
    b.addEventListener('click', () => {
      const i = state.next.indexOf(name);
      if (i >= 0) state.next.splice(i, 1); else state.next.push(name);
      pushState();
      renderChips();
    });
    box.appendChild(b);
  });
  const live = state.next.filter(q => locate(state.names, q) >= 0);
  $('nextName').textContent = live.length
    ? (live.length > 1 ? t('thenMore', { a: live[0], n: live.length - 1 }) : live[0])
    : t('random');
  $('nextBox').classList.toggle('set', live.length > 0);
}

function renderLog() {
  $('log').innerHTML = state.log.slice(0, 12).map(e => {
    const hm = new Date(e.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return `<li>${esc(e.name)}<small>${hm}</small>${e.chosen ? `<span class="chosen">${esc(t('chosen'))}</span>` : ''}</li>`;
  }).join('');
}

function renderLists() {
  const sel = $('listPick');
  const cur = sel.value;
  const keys = Object.keys(savedLists).sort((a, b) => a.localeCompare(b, 'vi'));
  sel.innerHTML = `<option value="">${esc(t('listsPh'))}</option>` +
    keys.map(k => `<option value="${esc(k)}">${esc(k)} (${savedLists[k].length})</option>`).join('');
  if (cur && savedLists[cur]) sel.value = cur;
  $('listDel').disabled = !sel.value;
}

function setBusy(on) {
  $('goBtn').disabled = on;
  if ($('skillToggleBtn')) $('skillToggleBtn').disabled = on;
  document.querySelectorAll('.catch-count-pill button').forEach(b => { b.disabled = on; });
  $('names').disabled = on;
  $('stageWrap').classList.toggle('busy', on);
  $('skipBtn').hidden = !on;
  document.querySelectorAll('input[name="scene"], input[name="skillMode"], input[name="catchCount"], input[name="outfit"], input[name="accessory"], input[name="charScale"], input[name="flockStyle"]').forEach(r => { r.disabled = on; });
}

function showWinCard(namesArr) {
  const list = Array.isArray(namesArr) ? namesArr : [namesArr];
  const S = SCENES[activeSceneId];
  $('winKicker').textContent = tr(S.kick);
  const el = $('winName');
  el.classList.toggle('multi', list.length > 1);
  el.innerHTML = list.map(n => `<span>${esc(n)}</span>`).join('');
  $('winRemove').textContent = tr(S.leave);
  $('win').hidden = false;
  $('winOk').focus();
}

function closeWin(applyDrop) {
  if ($('win').hidden) return;
  $('win').hidden = true;
  const shouldDrop = applyDrop && state.dropWinner && lastWinners.length;
  releaseCaught(!!shouldDrop);
  lastWinners = [];
}

/* ==================== SỰ KIỆN & PHÍM TẮT BÍ MẬT ==================== */
function takeTyped() {
  const tx = typed; typed = ''; clearTimeout(typedTimer);
  if (!tx) return null;
  if (/^\d+$/.test(tx)) {
    const exact = state.names.indexOf(tx);
    if (exact >= 0) return state.names[exact];
    const k = parseInt(tx, 10) - 1;
    return state.names[k] ?? null;
  }
  const i = locate(state.names, tx);
  return i >= 0 ? state.names[i] : null;
}


/* ==================== NHẬP DANH SÁCH TỪ FILE .TXT / .CSV / EXCEL (.XLSX) ==================== */
function cleanImportedName(raw) {
  let s = String(raw ?? '').trim();
  if (!s) return '';
  s = s.replace(/^\s*#?\d+\s*[.):\-–—]\s*/, '').trim();
  return s;
}

function isHeaderRow(str) {
  const p = plain(str);
  return ['stt', 'tt', 'hovaten', 'hoten', 'ten', 'tenhocsinh', 'hocsinh', 'danhsach', 'name', 'fullname', 'student', 'studentname', 'lop', 'class'].includes(p);
}

function showImportMsg(msg, isErr = false) {
  const el = $('importStatus');
  if (!el) return;
  el.textContent = msg;
  el.classList.toggle('err', isErr);
  el.hidden = false;
  clearTimeout(el._t);
  el._t = setTimeout(() => { el.hidden = true; }, 4500);
}

function extractNamesFromRows(rows) {
  const cleanRows = rows
    .map(r => (Array.isArray(r) ? r : [r]).map(c => String(c ?? '').trim()))
    .filter(r => r.some(Boolean));
  if (!cleanRows.length) return [];

  const sample = cleanRows.slice(0, Math.min(12, cleanRows.length));
  const maxCols = Math.max(...sample.map(r => r.length));
  let nameCol = 0;
  let lastNameCol = -1;

  if (maxCols > 1) {
    const headerIdx = sample[0].findIndex(c => {
      const p = plain(c);
      return p.includes('hovaten') || p.includes('hoten') || p === 'ten' || p === 'name' || p === 'fullname';
    });
    if (headerIdx >= 0) {
      nameCol = headerIdx;
    } else {
      const col0Nums = sample.filter(r => /^\d+$/.test(r[0] || '')).length;
      if (col0Nums >= Math.max(1, sample.length * 0.5)) nameCol = 1;
    }
    const h0 = plain(sample[0][nameCol] || '');
    const h1 = plain(sample[0][nameCol + 1] || '');
    if ((h0 === 'ho' || h0 === 'hodem' || h0 === 'holot') && h1 === 'ten') {
      lastNameCol = nameCol + 1;
    }
  }

  const out = [];
  cleanRows.forEach((r, idx) => {
    let val = lastNameCol >= 0
      ? `${r[nameCol] || ''} ${r[lastNameCol] || ''}`.trim()
      : (r[nameCol] || r.find(Boolean) || '');
    val = cleanImportedName(val);
    if (!val) return;
    if (idx === 0 && isHeaderRow(val)) return;
    if (/^\d+$/.test(val) && maxCols > 1) return;
    out.push(val);
  });
  return out;
}

async function handleImportFile(file) {
  if (!file) return;
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  let imported = [];

  try {
    if (ext === 'xlsx' || ext === 'xls') {
      if (!window.XLSX) {
        showImportMsg(t('importNeedXlsx'), true);
        return;
      }
      const buf = await file.arrayBuffer();
      const wb = window.XLSX.read(buf, { type: 'array' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = window.XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
      imported = extractNamesFromRows(rows);
    } else {
      const text = await file.text();
      const lines = text.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
      const hasDelim = lines.some(l => l.includes(',') || l.includes('\t') || l.includes(';'));
      if (hasDelim) {
        const rows = lines.map(l => l.split(/[,;\t]/).map(c => c.replace(/^"|"$/g, '').trim()));
        imported = extractNamesFromRows(rows);
      } else {
        imported = lines.map(cleanImportedName).filter((v, i) => v && !(i === 0 && isHeaderRow(v)));
      }
    }

    if (!imported.length) {
      showImportMsg(t('importEmpty'), true);
      return;
    }

    state.names = imported.slice(0, 120);
    state.next = [];
    pushState();
    renderDesk();
    syncCritters();
    showImportMsg(t('importOk', { n: state.names.length, file: file.name }), false);
  } catch (err) {
    console.error(err);
    showImportMsg(t('importEmpty'), true);
  }
}

function bindEvents() {
  $('names').addEventListener('input', () => {
    state.names = $('names').value.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    $('count').textContent = `(${state.names.length})`;
    renderChips();
    syncCritters();
    pushState();
  });

  $('title').addEventListener('blur', () => {
    const v = $('title').textContent.replace(/\s+/g, ' ').trim();
    state.title = (v === STR.vi.defaultTitle || v === STR.en.defaultTitle) ? '' : v;
    pushState();
  });

  $('shuffleBtn').addEventListener('click', () => {
    for (let i = state.names.length - 1; i > 0; i--) {
      const j = Math.floor(cryptoRand() * (i + 1));
      [state.names[i], state.names[j]] = [state.names[j], state.names[i]];
    }
    pushState(); renderDesk(); syncCritters();
  });

  $('sortBtn').addEventListener('click', () => {
    state.names.sort((a, b) => a.localeCompare(b, 'vi', { numeric: true }));
    pushState(); renderDesk(); syncCritters();
  });

  let clearArmed = false;
  $('clearBtn').addEventListener('click', () => {
    if (state.names.length && !clearArmed) {
      clearArmed = true; $('clearBtn').textContent = t('sure');
      setTimeout(() => { clearArmed = false; $('clearBtn').textContent = t('clear'); }, 2500);
      return;
    }
    clearArmed = false; $('clearBtn').textContent = t('clear');
    state.names = []; state.next = [];
    pushState(); renderDesk(); syncCritters();
  });

  $('numBtn').addEventListener('click', () => { $('numRow').hidden = !$('numRow').hidden; });
  $('numCancel').addEventListener('click', () => { $('numRow').hidden = true; });
  $('numRow').addEventListener('submit', e => {
    e.preventDefault();
    let a = parseInt($('numFrom').value, 10), b = parseInt($('numTo').value, 10);
    if (isNaN(a) || isNaN(b)) return;
    if (a > b) [a, b] = [b, a];
    b = Math.min(b, a + 80);
    state.names = Array.from({ length: b - a + 1 }, (_, i) => String(a + i));
    state.next = [];
    $('numRow').hidden = true;
    pushState(); renderDesk(); syncCritters();
  });

  $('listPick').addEventListener('change', e => {
    const k = e.target.value;
    $('listDel').disabled = !k;
    if (k && Array.isArray(savedLists[k])) {
      state.names = [...savedLists[k]]; state.next = [];
      pushState(); renderDesk(); syncCritters();
    }
  });
  $('listSave').addEventListener('click', () => {
    if (!state.names.length) return;
    $('saveRow').hidden = false;
    $('listName').value = $('listPick').value || '';
    $('listName').focus();
  });
  $('saveCancel').addEventListener('click', () => { $('saveRow').hidden = true; });
  $('saveRow').addEventListener('submit', e => {
    e.preventDefault();
    const n = $('listName').value.trim();
    if (!n || !state.names.length) return;
    savedLists[n] = [...state.names];
    $('saveRow').hidden = true;
    pushLists(); renderLists();
    $('listPick').value = n; $('listDel').disabled = false;
  });
  $('listDel').addEventListener('click', () => {
    const k = $('listPick').value;
    if (!k) return;
    delete savedLists[k];
    $('listPick').value = '';
    pushLists(); renderLists();
  });

  $('nextClear').addEventListener('click', () => { state.next = []; pushState(); renderChips(); });
  $('dropWinner').addEventListener('change', e => { state.dropWinner = e.target.checked; pushState(); });
  document.querySelectorAll('input[name="len"]').forEach(r => {
    r.addEventListener('change', () => { if (r.checked) { state.length = r.value; pushState(); } });
  });
  document.querySelectorAll('input[name="skillMode"]').forEach(r => {
    r.addEventListener('change', () => { if (r.checked) { state.skillMode = r.value; pushState(); renderDesk(); } });
  });
  $('skillToggleBtn').addEventListener('click', () => {
    if (hunting) return;
    state.skillMode = state.skillMode === 'off' ? 'auto' : 'off';
    pushState();
    renderDesk();
  });
  document.querySelectorAll('input[name="catchCount"]').forEach(r => {
    r.addEventListener('change', () => {
      if (r.checked && !hunting) { state.catchCount = parseInt(r.value, 10) || 1; pushState(); renderDesk(); }
    });
  });
  document.querySelectorAll('.catch-count-pill button').forEach(b => {
    b.addEventListener('click', () => {
      if (hunting) return;
      state.catchCount = parseInt(b.dataset.catch, 10) || 1;
      pushState();
      renderDesk();
    });
  });
  $('importBtn').addEventListener('click', () => { $('importFile').value = ''; $('importFile').click(); });
  $('importFile').addEventListener('change', e => {
    const file = e.target.files?.[0];
    if (file) handleImportFile(file);
  });

  const bindAppearanceRadio = (name, key) => {
    document.querySelectorAll(`input[name="${name}"]`).forEach(r => {
      r.addEventListener('change', () => {
        if (!r.checked || hunting) return;
        state.appearance = { ...state.appearance, [key]: r.value };
        pushState();
        rebuildCatcherAndCritters();
      });
    });
  };
  bindAppearanceRadio('outfit', 'outfit');
  bindAppearanceRadio('accessory', 'accessory');
  bindAppearanceRadio('charScale', 'scale');
  bindAppearanceRadio('flockStyle', 'flockStyle');

  document.querySelectorAll('.lang button').forEach(b => {
    b.addEventListener('click', () => { state.lang = b.dataset.lang; pushState(); applyLang(); });
  });

  $('soundBtn').addEventListener('click', () => {
    state.sound = !state.sound;
    sound.setEnabled(state.sound);
    pushState();
    $('soundBtn').setAttribute('aria-pressed', state.sound ? 'true' : 'false');
  const skOn = (state.skillMode || 'auto') !== 'off';
  const skBtn = $('skillToggleBtn');
  if (skBtn) {
    skBtn.setAttribute('aria-pressed', skOn ? 'true' : 'false');
    skBtn.textContent = skOn ? t('skillBtnOn') : t('skillBtnOff');
  }
  });
  $('deskBtn').addEventListener('click', () => {
    const off = $('main').classList.toggle('desk-off');
    $('deskBtn').setAttribute('aria-expanded', off ? 'false' : 'true');
  });
  $('showClass').addEventListener('click', () => {
    $('main').classList.add('desk-off');
    $('deskBtn').setAttribute('aria-expanded', 'false');
    document.activeElement?.blur();
  });
  $('fullBtn').addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.();
  });

  $('remoteBtn').addEventListener('click', () => window.open('/?remote=1', 'catch-remote', 'width=460,height=860'));
  $('qrBtn').addEventListener('click', () => {
    const pageUrl = location.href.split('?')[0];
    $('qrUrl').value = pageUrl;
    $('qrImg').src = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(pageUrl)}`;
    $('qrModal').hidden = false;
  });
  $('qrCopy').addEventListener('click', () => {
    navigator.clipboard?.writeText($('qrUrl').value);
    $('qrCopy').textContent = t('copied');
    setTimeout(() => { $('qrCopy').textContent = t('copy'); }, 1500);
  });
  $('qrClose').addEventListener('click', () => { $('qrModal').hidden = true; });
  $('qrModal').addEventListener('click', e => { if (e.target === $('qrModal')) $('qrModal').hidden = true; });

  $('remoteGo').addEventListener('click', () => sendCommand('go'));
  $('remoteSkip').addEventListener('click', () => sendCommand('skip'));
  $('remoteClose').addEventListener('click', () => sendCommand('closeWin'));

  $('goBtn').addEventListener('click', () => startRound(takeTyped()));
  $('canvas3d').addEventListener('click', () => { if (!hunting) startRound(takeTyped()); });
  $('skipBtn').addEventListener('click', () => { if (hunting) { skipping = true; speedUp = 3.2; $('skipBtn').hidden = true; } });
  $('winOk').addEventListener('click', () => closeWin(true));
  $('winAgain').addEventListener('click', () => { closeWin(true); setTimeout(() => startRound(null), 260); });
  $('winRemove').addEventListener('click', () => { $('win').hidden = true; releaseCaught(true); lastWinners = []; });
  $('win').addEventListener('click', e => { if (e.target === $('win')) closeWin(true); });

  document.addEventListener('keydown', e => {
    if (IS_REMOTE) return;
    const el = e.target;
    if (el && (el.isContentEditable || /^(TEXTAREA|INPUT|SELECT)$/.test(el.tagName))) return;
    if (!$('win').hidden) {
      if (['Enter', ' ', 'Escape'].includes(e.key)) { e.preventDefault(); closeWin(true); }
      return;
    }
    if (hunting) { if (e.key === ' ' || e.key === 'Enter') e.preventDefault(); return; }
    if (e.key === ' ' || e.key === 'Enter') {
      if (el?.tagName === 'BUTTON' && el !== $('goBtn')) return;
      e.preventDefault();
      startRound(takeTyped());
      return;
    }
    if (e.key === 'Escape') { typed = ''; return; }
    if (e.key === 'Backspace') { typed = typed.slice(0, -1); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key.length === 1 && /[\p{L}\p{N}]/u.test(e.key)) {
      typed += e.key;
      clearTimeout(typedTimer);
      typedTimer = setTimeout(() => { typed = ''; }, 12000);
    }
  });
}

/* ==================== KHỞI CHẠY ==================== */
if ('speechSynthesis' in window) { try { window.speechSynthesis.getVoices(); } catch {} }

async function boot() {
  bindEvents();
  loadLocalState();
  loadLocalLists();

  sound.setEnabled(state.sound);
  if (!IS_REMOTE) {
    initThree();
    load3DScene(state.theme === 'random' ? any(SCENE_KEYS) : state.theme);
    requestAnimationFrame(animate);
  }
  applyLang();
  connectSSE();
}

boot();
