// ============================================================
// 2.5D Flat Vector Character & Scene Prop Library (Reference Style)
// Supports modular expressions, lip-sync, eye blinks, tear drops, and South Asian outfits.
// ============================================================
window.Characters = {
  /**
   * Render a flat-vector SVG character matching the reference storytelling aesthetic.
   * @param {Object} opts
   * @param {string} opts.role - 'boy' | 'brother' | 'mother' | 'aunty' | 'doctor' | 'crowd'
   * @param {string} opts.expression - 'neutral' | 'sad' | 'happy' | 'angry' | 'shocked' | 'smug'
   * @param {boolean} opts.talking - animates open mouth / lip-sync state
   * @param {boolean} opts.tear - shows teardrop on cheek
   * @param {number} opts.scale - scale multiplier (default 1)
   * @param {boolean} opts.flip - mirror horizontally if true
   * @param {string} opts.prop - optional held prop: 'marksheet_fail' | 'phone' | 'sweetbox' | 'envelope' | 'toolbox' | 'none'
   */
  render(opts = {}) {
    const {
      role = 'boy',
      expression = 'neutral',
      talking = false,
      tear = false,
      scale = 1,
      flip = false,
      prop = 'none'
    } = opts;

    const palettes = {
      boy:     { skin: '#D4956A', skinDark: '#B87A52', shirt: '#6C7A89', collar: '#4B5563', hair: '#1A1A1A' },
      brother: { skin: '#DFA37A', skinDark: '#C2855D', shirt: '#9EC5E5', collar: '#6FA3CC', hair: '#181818' },
      mother:  { skin: '#C98860', skinDark: '#AD6F49', shirt: '#2E6F73', saree: '#A83232', sareeBorder: '#D97706', hair: '#181818' },
      aunty:   { skin: '#D69970', skinDark: '#B87C54', shirt: '#EAB308', saree: '#1E40AF', sareeBorder: '#F59E0B', hair: '#271A14' },
      doctor:  { skin: '#D2946B', skinDark: '#B57851', shirt: '#F8FAFC', collar: '#3B82F6', hair: '#9CA3AF' },
      crowd:   { skin: '#C88A62', skinDark: '#AA6E48', shirt: '#7C3AED', collar: '#5B21B6', hair: '#1F2937' },
      girl:    { skin: '#DDA07A', skinDark: '#BF825C', shirt: '#CE8294', collar: '#B0657A', hair: '#1C1412' }
    };
    const p = palettes[role] || palettes.boy;

    const brows = {
      neutral: `<path d="M116 118 Q130 113 142 118" stroke="#1A1A1A" stroke-width="4" fill="none" stroke-linecap="round"/>
                <path d="M158 118 Q170 113 184 118" stroke="#1A1A1A" stroke-width="4" fill="none" stroke-linecap="round"/>`,
      sad:     `<path d="M116 123 Q130 115 142 116" stroke="#1A1A1A" stroke-width="4" fill="none" stroke-linecap="round"/>
                <path d="M158 116 Q170 115 184 123" stroke="#1A1A1A" stroke-width="4" fill="none" stroke-linecap="round"/>`,
      angry:   `<path d="M116 113 L143 123" stroke="#1A1A1A" stroke-width="4.5" fill="none" stroke-linecap="round"/>
                <path d="M184 113 L157 123" stroke="#1A1A1A" stroke-width="4.5" fill="none" stroke-linecap="round"/>`,
      shocked: `<path d="M116 109 Q130 100 142 109" stroke="#1A1A1A" stroke-width="4" fill="none" stroke-linecap="round"/>
                <path d="M158 109 Q170 100 184 109" stroke="#1A1A1A" stroke-width="4" fill="none" stroke-linecap="round"/>`,
      smug:    `<path d="M116 119 Q130 115 142 119" stroke="#1A1A1A" stroke-width="4" fill="none" stroke-linecap="round"/>
                <path d="M158 112 Q170 106 184 113" stroke="#1A1A1A" stroke-width="4" fill="none" stroke-linecap="round"/>`,
      happy:   `<path d="M116 115 Q130 109 142 115" stroke="#1A1A1A" stroke-width="4" fill="none" stroke-linecap="round"/>
                <path d="M158 115 Q170 109 184 115" stroke="#1A1A1A" stroke-width="4" fill="none" stroke-linecap="round"/>`
    };

    let mouthSvg = `<path d="M138 172 Q150 176 162 172" stroke="#5A2D1C" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
    if (talking) {
      mouthSvg = `<ellipse cx="150" cy="173" rx="10" ry="7.5" fill="#4A1D12"/><path d="M142 175 Q150 181 158 175" fill="#E06D6D"/>`;
    } else if (expression === 'sad') {
      mouthSvg = `<path d="M137 177 Q150 167 163 177" stroke="#5A2D1C" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
    } else if (expression === 'angry') {
      mouthSvg = `<path d="M137 176 L163 174" stroke="#5A2D1C" stroke-width="3.8" fill="none" stroke-linecap="round"/>`;
    } else if (expression === 'happy' || expression === 'smug') {
      mouthSvg = `<path d="M135 168 Q150 183 165 168 Z" fill="#FFFFFF" stroke="#5A2D1C" stroke-width="2.5"/>`;
    } else if (expression === 'shocked') {
      mouthSvg = `<ellipse cx="150" cy="174" rx="7.5" ry="9.5" fill="#4A1D12"/>`;
    }

    const sareeWrap = (role === 'mother')
      ? `<path d="M92 84 Q150 42 208 84 L228 465 L72 465 Z" fill="${p.shirt}"/>
         <path d="M88 220 L218 355 L218 465 L82 465 Z" fill="${p.saree}"/>
         <path d="M88 220 L218 355" stroke="${p.sareeBorder}" stroke-width="7"/>`
      : (role === 'aunty')
      ? `<circle cx="150" cy="64" r="24" fill="${p.hair}"/>
         <path d="M85 215 L218 350 L218 465 L82 465 Z" fill="${p.saree}"/>
         <path d="M85 215 L218 350" stroke="${p.sareeBorder}" stroke-width="7"/>`
      : '';

    const doctorCoat = (role === 'doctor')
      ? `<path d="M122 198 L150 265 L178 198 Z" fill="${p.collar}"/>
         <path d="M115 215 Q110 275 130 295 M185 215 Q190 275 170 295" stroke="#334155" stroke-width="5" fill="none"/>
         <circle cx="130" cy="298" r="8" fill="#94A3B8"/>`
      : '';

    const glasses = (role === 'aunty' || role === 'doctor')
      ? `<rect x="114" y="121" width="29" height="19" rx="5" fill="rgba(255,255,255,0.15)" stroke="${role === 'aunty' ? '#B91C1C' : '#334155'}" stroke-width="3"/>
         <rect x="157" y="121" width="29" height="19" rx="5" fill="rgba(255,255,255,0.15)" stroke="${role === 'aunty' ? '#B91C1C' : '#334155'}" stroke-width="3"/>
         <line x1="143" y1="130" x2="157" y2="130" stroke="#334155" stroke-width="3"/>`
      : '';

    const tearDrop = tear
      ? `<path d="M173 142 Q180 155 173 160 Q166 155 173 142 Z" fill="#7DD3FC"/>`
      : '';

    let propSvg = '';
    if (prop === 'marksheet_fail') {
      propSvg = `<g transform="translate(175,245) rotate(-8)">
        <rect x="0" y="0" width="76" height="96" rx="4" fill="#FFFDF9" stroke="#CBD5E1" stroke-width="2"/>
        <line x1="12" y1="20" x2="64" y2="20" stroke="#94A3B8" stroke-width="4"/>
        <line x1="12" y1="34" x2="54" y2="34" stroke="#CBD5E1" stroke-width="3"/>
        <rect x="12" y="50" width="52" height="30" rx="4" fill="#FEE2E2" stroke="#DC2626" stroke-width="2"/>
        <text x="38" y="71" font-family="Hind Siliguri, sans-serif" font-size="18" font-weight="700" fill="#DC2626" text-anchor="middle">ফেল</text>
      </g>`;
    } else if (prop === 'sweetbox') {
      propSvg = `<g transform="translate(95,280)">
        <rect x="0" y="12" width="110" height="46" rx="6" fill="#F59E0B" stroke="#B45309" stroke-width="2"/>
        <rect x="-4" y="4" width="118" height="16" rx="4" fill="#FBBF24"/>
        <rect x="46" y="4" width="18" height="54" fill="#DC2626"/>
      </g>`;
    } else if (prop === 'envelope') {
      propSvg = `<g transform="translate(100,275) rotate(-4)">
        <rect x="0" y="0" width="104" height="62" rx="6" fill="#FDE68A" stroke="#D97706" stroke-width="2.5"/>
        <path d="M0 0 L52 34 L104 0" fill="none" stroke="#D97706" stroke-width="2.5"/>
      </g>`;
    } else if (prop === 'phone') {
      propSvg = `<g transform="translate(125,268)">
        <rect x="0" y="0" width="36" height="62" rx="6" fill="#1E293B" stroke="#475569" stroke-width="2"/>
        <rect x="4" y="6" width="28" height="48" rx="2" fill="#38BDF8"/>
      </g>`;
    }

    const transformStr = flip ? 'transform="scale(-1,1) translate(-300,0)"' : '';
    return `
      <svg viewBox="0 0 300 480" width="${Math.round(300 * scale)}" height="${Math.round(480 * scale)}" xmlns="http://www.w3.org/2000/svg" style="overflow:visible">
        <g ${transformStr}>
          <!-- Torso -->
          <path d="M78 225 Q78 196 115 196 L185 196 Q222 196 222 225 L234 465 L66 465 Z" fill="${p.shirt}"/>
          ${sareeWrap}
          ${doctorCoat}
          <!-- Neck -->
          <rect x="133" y="176" width="34" height="30" rx="10" fill="${p.skin}"/>
          <path d="M133 176 L167 176 L167 188 Q150 194 133 188 Z" fill="${p.skinDark}"/>
          <!-- Ears -->
          <circle cx="106" cy="136" r="10" fill="${p.skin}"/>
          <circle cx="194" cy="136" r="10" fill="${p.skin}"/>
          <!-- Head -->
          <rect x="107" y="84" width="86" height="106" rx="42" fill="${p.skin}"/>
          <!-- Hair -->
          <path d="M105 122 Q105 74 150 74 Q195 74 195 122 Q186 96 150 96 Q114 96 105 122 Z" fill="${p.hair}"/>
          <!-- Eyes -->
          <g class="eyes" style="transform-origin:150px 131px">
            <circle cx="130" cy="131" r="7.5" fill="#FFFFFF"/>
            <circle cx="131" cy="131" r="4" fill="#111827"/>
            <circle cx="170" cy="131" r="7.5" fill="#FFFFFF"/>
            <circle cx="171" cy="131" r="4" fill="#111827"/>
          </g>
          ${brows[expression] || brows.neutral}
          ${glasses}
          <!-- Nose -->
          <path d="M150 135 L145 154 L154 154" stroke="${p.skinDark}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
          <!-- Mouth -->
          ${mouthSvg}
          ${tearDrop}
          <!-- Arms / Folded Hands -->
          <rect x="102" y="295" width="96" height="26" rx="13" fill="${p.skin}" stroke="${p.skinDark}" stroke-width="2"/>
          ${propSvg}
        </g>
      </svg>
    `;
  },

  /**
   * Ready-made full-screen 1080x1920 flat-vector room/scene backgrounds
   * @param {string} type - 'living_room' | 'study_night' | 'repair_shop' | 'doctor_clinic' | 'wedding_stage' | 'street_wall' | 'dark_moral'
   */
  bg(type = 'living_room') {
    if (type === 'living_room') {
      return `<svg viewBox="0 0 1080 1920" width="1080" height="1920" xmlns="http://www.w3.org/2000/svg">
        <rect width="1080" height="1920" fill="#E8D4B7"/>
        <!-- Wall Moulding & Floor -->
        <rect y="1380" width="1080" height="540" fill="#C49A6C"/>
        <rect y="1365" width="1080" height="22" fill="#8C6239"/>
        <!-- Window (Left) -->
        <rect x="90" y="420" width="260" height="360" rx="8" fill="#BAE6FD" stroke="#784B2A" stroke-width="14"/>
        <circle cx="160" cy="510" r="36" fill="#FEF08A" opacity="0.85"/>
        <path d="M90 660 Q180 610 260 660 T350 650 L350 780 L90 780 Z" fill="#86EFAC"/>
        <line x1="220" y1="420" x2="220" y2="780" stroke="#784B2A" stroke-width="10"/>
        <line x1="90" y1="600" x2="350" y2="600" stroke="#784B2A" stroke-width="10"/>
        <!-- Doorway (Right) -->
        <rect x="820" y="460" width="230" height="905" fill="#A67B5B" stroke="#6B4423" stroke-width="14"/>
        <rect x="850" y="490" width="170" height="875" fill="#F5E6D3"/>
        <!-- Wall Clock -->
        <circle cx="540" cy="460" r="54" fill="#FFFDF9" stroke="#5C4033" stroke-width="10"/>
        <line x1="540" y1="460" x2="540" y2="426" stroke="#1E293B" stroke-width="5" stroke-linecap="round"/>
        <line x1="540" y1="460" x2="564" y2="460" stroke="#DC2626" stroke-width="4" stroke-linecap="round"/>
        <!-- Study Table -->
        <rect x="240" y="1090" width="440" height="26" rx="6" fill="#8B5A2B"/>
        <rect x="270" y="1116" width="28" height="270" fill="#6F441E"/>
        <rect x="620" y="1116" width="28" height="270" fill="#6F441E"/>
        <!-- Books & Red Toolbox on Table -->
        <rect x="280" y="1064" width="90" height="26" rx="3" fill="#2563EB"/>
        <rect x="290" y="1042" width="80" height="22" rx="3" fill="#16A34A"/>
        <rect x="520" y="1038" width="110" height="52" rx="6" fill="#DC2626"/>
        <rect x="552" y="1024" width="46" height="14" rx="3" fill="none" stroke="#991B1B" stroke-width="5"/>
      </svg>`;
    }
    if (type === 'repair_shop') {
      return `<svg viewBox="0 0 1080 1920" width="1080" height="1920" xmlns="http://www.w3.org/2000/svg">
        <rect width="1080" height="1920" fill="#DCE6EC"/>
        <!-- Shop Header Signboard -->
        <rect x="110" y="340" width="860" height="130" rx="14" fill="#1E3A8A" stroke="#F59E0B" stroke-width="8"/>
        <text x="540" y="422" font-family="Hind Siliguri, sans-serif" font-size="52" font-weight="700" fill="#FDE047" text-anchor="middle">তামিম মোবাইল সার্ভিসিং</text>
        <!-- Back Wall Shelves -->
        <rect x="120" y="540" width="340" height="18" fill="#64748B"/>
        <rect x="140" y="485" width="55" height="55" rx="4" fill="#38BDF8"/>
        <rect x="210" y="485" width="55" height="55" rx="4" fill="#F43F5E"/>
        <rect x="280" y="485" width="55" height="55" rx="4" fill="#10B981"/>
        <!-- Service Counter -->
        <rect y="1140" width="1080" height="780" fill="#94A3B8"/>
        <rect y="1120" width="1080" height="36" fill="#334155"/>
        <!-- Microscope / Soldering Station -->
        <rect x="360" y="1030" width="90" height="90" rx="8" fill="#475569"/>
        <circle cx="405" cy="1010" r="24" fill="#0EA5E9"/>
      </svg>`;
    }
    if (type === 'doctor_clinic') {
      return `<svg viewBox="0 0 1080 1920" width="1080" height="1920" xmlns="http://www.w3.org/2000/svg">
        <rect width="1080" height="1920" fill="#E6F4F1"/>
        <rect y="1380" width="1080" height="540" fill="#CBD5E1"/>
        <!-- Eye / Alphabet Chart on Wall -->
        <rect x="130" y="450" width="210" height="290" rx="8" fill="#FFFFFF" stroke="#64748B" stroke-width="6"/>
        <text x="235" y="520" font-family="Hind Siliguri, sans-serif" font-size="44" font-weight="700" fill="#0F172A" text-anchor="middle">অ আ ক খ</text>
        <text x="235" y="580" font-family="Hind Siliguri, sans-serif" font-size="32" font-weight="700" fill="#334155" text-anchor="middle">ই ঈ উ ঊ</text>
        <text x="235" y="635" font-family="Hind Siliguri, sans-serif" font-size="24" font-weight="700" fill="#64748B" text-anchor="middle">গ ঘ ঙ চ ছ</text>
        <!-- Doctor Desk -->
        <rect x="180" y="1120" width="720" height="280" rx="10" fill="#8B5A2B"/>
        <rect x="290" y="1180" width="380" height="74" rx="8" fill="#FEF3C7" stroke="#92400E" stroke-width="4"/>
        <text x="480" y="1230" font-family="Hind Siliguri, sans-serif" font-size="36" font-weight="700" fill="#78350F" text-anchor="middle">শিশু বিশেষজ্ঞ</text>
      </svg>`;
    }
    if (type === 'study_night') {
      return `<svg viewBox="0 0 1080 1920" width="1080" height="1920" xmlns="http://www.w3.org/2000/svg">
        <rect width="1080" height="1920" fill="#1E293B"/>
        <rect y="1380" width="1080" height="540" fill="#0F172A"/>
        <!-- Night Window with Moon -->
        <rect x="120" y="440" width="260" height="340" rx="8" fill="#020617" stroke="#334155" stroke-width="12"/>
        <circle cx="290" cy="520" r="28" fill="#FEF08A"/>
        <circle cx="180" cy="500" r="4" fill="#FFFFFF"/>
        <circle cx="220" cy="560" r="3" fill="#FFFFFF"/>
        <!-- Warm Desk Lamp Glow -->
        <circle cx="620" cy="960" r="260" fill="#FDE047" opacity="0.14"/>
        <rect x="260" y="1120" width="540" height="260" fill="#334155"/>
      </svg>`;
    }
    // dark_moral (ending card background)
    return `<svg viewBox="0 0 1080 1920" width="1080" height="1920" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="moralGlow" cx="50%" cy="42%" r="55%">
          <stop offset="0%" stop-color="#292524"/>
          <stop offset="100%" stop-color="#0C0A09"/>
        </radialGradient>
      </defs>
      <rect width="1080" height="1920" fill="url(#moralGlow)"/>
      <circle cx="220" cy="480" r="5" fill="#F59E0B" opacity="0.5"/>
      <circle cx="840" cy="620" r="6" fill="#FDE047" opacity="0.45"/>
      <circle cx="310" cy="1120" r="4" fill="#F59E0B" opacity="0.4"/>
      <circle cx="780" cy="1280" r="5" fill="#FDE047" opacity="0.5"/>
    </svg>`;
  },

  /**
   * Hand-drawn red callout circle + arrow SVG (animated stroke-dashoffset friendly)
   */
  redCircle(w = 220, h = 220) {
    return `<svg viewBox="0 0 220 220" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="110" cy="110" rx="95" ry="88" fill="none" stroke="#E63946" stroke-width="9" stroke-linecap="round" stroke-dasharray="600" stroke-dashoffset="0"/>
    </svg>`;
  }
};