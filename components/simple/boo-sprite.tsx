"use client";

import React, { type RefObject } from "react";
import type { BooPose } from "@/lib/boo-types";

interface BooSpriteProps {
  pose: BooPose;
  className?: string;
  tailRef?: RefObject<SVGGElement>;
  pawRef?: RefObject<SVGGElement>;
  frontLegRef?: RefObject<SVGGElement>;
  backLegRef?: RefObject<SVGGElement>;
  headRef?: RefObject<SVGGElement>;
  zzzRef?: RefObject<SVGGElement>;
}

/**
 * Layered 2D line-art SVG of Boo, proportioned and inked to match IsnaAvatar3D
 * (#111111 primary stroke, #FFFFFF / #F6F6F4 coat, pastel pink ears & blush).
 * Purely visual: zero <text> nodes or speech bubbles.
 *
 * Orientation convention: "walk" is drawn facing RIGHT natively so horizontal
 * turning uses scaleX(1) for right and scaleX(-1) for left.
 */
export function BooSprite({
  pose,
  className = "",
  tailRef,
  pawRef,
  frontLegRef,
  backLegRef,
  headRef,
  zzzRef,
}: BooSpriteProps) {
  return (
    <svg
      viewBox="0 0 220 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`w-full h-auto block select-none overflow-visible ${className}`}
    >
      {/* Subtle contact shadow */}
      <ellipse
        cx={pose === "walk" ? 110 : pose === "nap" ? 110 : 108}
        cy="183"
        rx={pose === "nap" ? 72 : pose === "walk" ? 64 : pose === "paw-tap" ? 60 : 48}
        ry="7.5"
        fill="#111111"
        opacity="0.08"
      />

      {pose === "walk" && (
        <g>
          {/* Curved upright S-tail on back (left) side */}
          <g ref={tailRef} style={{ transformOrigin: "63px 120px" }}>
            <path
              d="M62 120C42 116 32 98 37 74C40 58 31 50 24 54"
              stroke="#111111"
              strokeWidth="19"
              strokeLinecap="round"
            />
            <path
              d="M62 120C42 116 32 98 37 74C40 58 31 50 24 54"
              stroke="#F6F6F4"
              strokeWidth="12.2"
              strokeLinecap="round"
            />
          </g>

          {/* Far legs (slightly darker ivory for layered depth) */}
          <g ref={backLegRef} style={{ transformOrigin: "72px 136px" }}>
            {/* Far back leg */}
            <path
              d="M78 134C74 152 67 166 64 176C63 181 70 184 78 182C84 180 87 171 89 154L92 137"
              fill="#EFEFED"
              stroke="#111111"
              strokeWidth="3.4"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            {/* Far front leg stepping back */}
            <path
              d="M114 138C110 154 102 167 98 175C96 180 103 183 111 181C118 179 122 168 125 150L128 136"
              fill="#EFEFED"
              stroke="#111111"
              strokeWidth="3.4"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          </g>

          {/* Rounded plump torso */}
          <path
            d="M58 122C58 101 82 96 116 98C136 99 149 108 148 126C147 142 132 149 106 149C76 149 58 140 58 122Z"
            fill="#FFFFFF"
            stroke="#111111"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Soft belly shading */}
          <path
            d="M78 141C92 146 114 146 128 140"
            stroke="#E4E4E7"
            strokeWidth="4"
            strokeLinecap="round"
          />

          {/* Near legs */}
          <g ref={frontLegRef} style={{ transformOrigin: "130px 136px" }}>
            {/* Near back leg planted */}
            <path
              d="M66 131C61 146 57 162 56 173C56 179 65 182 73 179C79 177 82 165 84 149"
              fill="#FFFFFF"
              stroke="#111111"
              strokeWidth="3.5"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            {/* Near front leg lifting forward gracefully */}
            <path
              d="M126 134C133 148 144 159 152 166C157 170 154 179 146 180C138 180 128 171 121 158L116 144"
              fill="#FFFFFF"
              stroke="#111111"
              strokeWidth="3.5"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            {/* Subtle toe lines */}
            <path d="M62 178L64 175" stroke="#111111" strokeWidth="2.1" strokeLinecap="round" />
            <path d="M148 178L146 174" stroke="#111111" strokeWidth="2.1" strokeLinecap="round" />
          </g>

          {/* Expressive 3/4 forward-turned head facing RIGHT */}
          <g ref={headRef} style={{ transformOrigin: "138px 98px" }}>
            {/* Far ear (right) */}
            <path
              d="M150 61L168 31L176 66"
              fill="#F6F6F4"
              stroke="#111111"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <path d="M156 59L166 39L171 62" fill="#FBCFE8" />

            {/* Near ear (left) */}
            <path
              d="M108 66L112 29L136 53"
              fill="#FFFFFF"
              stroke="#111111"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <path d="M114 62L116 39L131 54" fill="#FBCFE8" />

            {/* Cheeky round head */}
            <path
              d="M99 88C98 59 119 46 144 48C171 50 186 68 183 94C180 116 160 125 136 124C112 123 99 109 99 88Z"
              fill="#FFFFFF"
              stroke="#111111"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />

            {/* Forehead gentle tuft */}
            <path
              d="M137 50C141 54 146 54 149 50"
              stroke="#E4E4E7"
              strokeWidth="2.4"
              strokeLinecap="round"
            />

            {/* Eyes */}
            <circle cx="136" cy="84" r="6.4" fill="#111111" />
            <circle cx="134" cy="81.6" r="2.2" fill="#FFFFFF" />
            <circle cx="166" cy="85" r="6.1" fill="#111111" />
            <circle cx="164" cy="82.6" r="2.1" fill="#FFFFFF" />

            {/* Blush cheeks */}
            <ellipse cx="122" cy="95" rx="7.5" ry="4" fill="#FB7185" opacity="0.32" />
            <ellipse cx="173" cy="96" rx="6.2" ry="3.6" fill="#FB7185" opacity="0.3" />

            {/* Pink nose + cheerful w-mouth */}
            <path d="M150 92H157L153.5 96.5Z" fill="#F472B6" />
            <path
              d="M145.5 99.5C147.8 104 151.5 104 153.5 99.5C155.5 104 159.2 104 161.5 99.5"
              stroke="#111111"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Whiskers */}
            <g stroke="#111111" strokeWidth="2.2" strokeLinecap="round" opacity="0.72">
              <path d="M106 88L90 84" />
              <path d="M105 95L88 97" />
              <path d="M179 90L195 87" />
              <path d="M178 97L194 100" />
            </g>
          </g>
        </g>
      )}

      {pose === "greet" && (
        <g>
          {/* Happy upright tail beside body */}
          <g ref={tailRef} style={{ transformOrigin: "136px 150px" }}>
            <path
              d="M136 150C160 148 176 126 171 96C168 82 158 76 152 82"
              stroke="#111111"
              strokeWidth="19"
              strokeLinecap="round"
            />
            <path
              d="M136 150C160 148 176 126 171 96C168 82 158 76 152 82"
              stroke="#F6F6F4"
              strokeWidth="12.2"
              strokeLinecap="round"
            />
          </g>

          {/* Sitting hind legs / haunches */}
          <path
            d="M68 148C59 156 59 175 69 179H145C155 175 155 156 146 148"
            fill="#F8F8F6"
            stroke="#111111"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />

          {/* Main torso */}
          <path
            d="M72 114C66 138 66 164 76 178H138C148 164 148 138 142 114"
            fill="#FFFFFF"
            stroke="#111111"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />

          {/* Soft chest fur shadow */}
          <path
            d="M90 128C98 135 116 135 124 128"
            stroke="#E4E4E7"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Grounded left & right paws */}
          <path
            d="M84 142C82 158 81 171 81 178C81 183 96 184 99 178C101 172 100 156 99 144"
            fill="#FFFFFF"
            stroke="#111111"
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M87 181V176" stroke="#111111" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M93 181V176" stroke="#111111" strokeWidth="2.1" strokeLinecap="round" />

          <path
            d="M115 144C114 156 113 172 115 178C118 184 133 183 133 178C133 171 132 158 130 142"
            fill="#FFFFFF"
            stroke="#111111"
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M121 181V176" stroke="#111111" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M127 181V176" stroke="#111111" strokeWidth="2.1" strokeLinecap="round" />

          {/* Raised waving greeting paw on left side with soft pink pads */}
          <g ref={pawRef} style={{ transformOrigin: "78px 128px" }}>
            <path
              d="M78 130C62 124 46 108 46 92C46 80 60 76 67 87C72 95 76 110 82 121"
              fill="#FFFFFF"
              stroke="#111111"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="57" cy="95" r="4.2" fill="#F9A8D4" />
            <circle cx="51" cy="88" r="2.2" fill="#F9A8D4" />
            <circle cx="56.5" cy="85" r="2.3" fill="#F9A8D4" />
            <circle cx="62.5" cy="87.5" r="2.1" fill="#F9A8D4" />
            {/* Tiny subtle wave arcs */}
            <path
              d="M36 82C33 88 33 95 36 101"
              stroke="#111111"
              strokeWidth="2.4"
              strokeLinecap="round"
              opacity="0.48"
            />
          </g>

          {/* Forward-facing joyful head */}
          <g ref={headRef} style={{ transformOrigin: "107px 112px" }}>
            {/* Ears */}
            <path
              d="M68 72L62 30L94 49"
              fill="#FFFFFF"
              stroke="#111111"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <path d="M72 67L68 41L88 52" fill="#FBCFE8" />

            <path
              d="M120 49L152 30L146 72"
              fill="#FFFFFF"
              stroke="#111111"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <path d="M126 52L146 41L142 67" fill="#FBCFE8" />

            {/* Round head */}
            <ellipse
              cx="107"
              cy="86"
              rx="48"
              ry="38"
              fill="#FFFFFF"
              stroke="#111111"
              strokeWidth="3.5"
            />

            {/* Bright happy smiling eyes */}
            <circle cx="88" cy="82" r="7" fill="#111111" />
            <circle cx="85.6" cy="79.2" r="2.4" fill="#FFFFFF" />
            <circle cx="126" cy="82" r="7" fill="#111111" />
            <circle cx="123.6" cy="79.2" r="2.4" fill="#FFFFFF" />

            {/* Blush */}
            <ellipse cx="73" cy="94" rx="8.5" ry="4.4" fill="#FB7185" opacity="0.34" />
            <ellipse cx="141" cy="94" rx="8.5" ry="4.4" fill="#FB7185" opacity="0.34" />

            {/* Pink nose + happy open smile */}
            <path d="M102.5 91H111.5L107 96Z" fill="#F472B6" />
            <path
              d="M99 98C101 107 113 107 115 98"
              fill="#FCA5A5"
              stroke="#111111"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M96 96.5C99.5 101 104 101 107 96.5C110 101 114.5 101 118 96.5"
              fill="#FFFFFF"
              stroke="#111111"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Whiskers */}
            <g stroke="#111111" strokeWidth="2.2" strokeLinecap="round" opacity="0.72">
              <path d="M62 87L44 83" />
              <path d="M61 95L43 97" />
              <path d="M152 87L170 83" />
              <path d="M153 95L171 97" />
            </g>
          </g>
        </g>
      )}

      {pose === "inspect" && (
        <g>
          {/* Inquisitive swishing tail */}
          <g ref={tailRef} style={{ transformOrigin: "136px 150px" }}>
            <path
              d="M136 150C160 150 176 130 171 101C168 88 159 84 154 90"
              stroke="#111111"
              strokeWidth="19"
              strokeLinecap="round"
            />
            <path
              d="M136 150C160 150 176 130 171 101C168 88 159 84 154 90"
              stroke="#F6F6F4"
              strokeWidth="12.2"
              strokeLinecap="round"
            />
          </g>

          {/* Subtle tail swish motion marks */}
          <g stroke="#111111" strokeWidth="2.2" strokeLinecap="round" opacity="0.38">
            <path d="M180 104C183 111 183 119 180 125" />
            <path d="M186 108C188 113 188 118 186 122" />
          </g>

          {/* Seated haunches */}
          <path
            d="M68 148C59 156 59 175 69 179H145C155 175 155 156 146 148"
            fill="#F8F8F6"
            stroke="#111111"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />

          {/* Upright body */}
          <path
            d="M72 114C66 138 66 164 76 178H138C148 164 148 138 142 114"
            fill="#FFFFFF"
            stroke="#111111"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />

          {/* Neat front paws */}
          <path
            d="M84 142C82 158 81 171 81 178C81 183 96 184 99 178C101 172 100 156 99 144"
            fill="#FFFFFF"
            stroke="#111111"
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M87 181V176" stroke="#111111" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M93 181V176" stroke="#111111" strokeWidth="2.1" strokeLinecap="round" />

          <path
            d="M115 144C114 156 113 172 115 178C118 184 133 183 133 178C133 171 132 158 130 142"
            fill="#FFFFFF"
            stroke="#111111"
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M121 181V176" stroke="#111111" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M127 181V176" stroke="#111111" strokeWidth="2.1" strokeLinecap="round" />

          {/* Tilted head with round QA inspector glasses */}
          <g
            ref={headRef}
            style={{ transformOrigin: "107px 112px" }}
            transform="rotate(-7 107 102)"
          >
            <path
              d="M68 72L62 30L94 49"
              fill="#FFFFFF"
              stroke="#111111"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <path d="M72 67L68 41L88 52" fill="#FBCFE8" />

            <path
              d="M120 49L152 30L146 72"
              fill="#FFFFFF"
              stroke="#111111"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <path d="M126 52L146 41L142 67" fill="#FBCFE8" />

            <ellipse
              cx="107"
              cy="86"
              rx="48"
              ry="38"
              fill="#FFFFFF"
              stroke="#111111"
              strokeWidth="3.5"
            />

            {/* Left eye squinting/winking in QA focus, right eye wide and observant */}
            <path
              d="M80 83C85 77 92 77 96 83"
              stroke="#111111"
              strokeWidth="3.4"
              strokeLinecap="round"
            />
            <circle cx="127" cy="83" r="6.8" fill="#111111" />
            <circle cx="124.8" cy="80.5" r="2.2" fill="#FFFFFF" />

            {/* Blush */}
            <ellipse cx="73" cy="95" rx="7.5" ry="3.8" fill="#FB7185" opacity="0.28" />
            <ellipse cx="141" cy="95" rx="7.5" ry="3.8" fill="#FB7185" opacity="0.28" />

            {/* Round thin-rimmed QA glasses */}
            <g>
              <circle
                cx="88"
                cy="83"
                r="15.5"
                fill="rgba(96, 165, 250, 0.09)"
                stroke="#111111"
                strokeWidth="3.1"
              />
              <path
                d="M78 75L84 79"
                stroke="#FFFFFF"
                strokeWidth="2.2"
                strokeLinecap="round"
                opacity="0.7"
              />
              <circle
                cx="127"
                cy="83"
                r="15.5"
                fill="rgba(96, 165, 250, 0.09)"
                stroke="#111111"
                strokeWidth="3.1"
              />
              <path
                d="M117 75L123 79"
                stroke="#FFFFFF"
                strokeWidth="2.2"
                strokeLinecap="round"
                opacity="0.7"
              />
              <path d="M103.5 82.5C106 80 109 80 111.5 82.5" stroke="#111111" strokeWidth="3" strokeLinecap="round" />
              <path d="M72.5 80L61 74" stroke="#111111" strokeWidth="2.6" strokeLinecap="round" />
              <path d="M142.5 80L154 74" stroke="#111111" strokeWidth="2.6" strokeLinecap="round" />
            </g>

            {/* Nose & curious mouth */}
            <path d="M103 93H111L107 97.5Z" fill="#F472B6" />
            <path
              d="M101 101C104 99 110 99 113 101"
              stroke="#111111"
              strokeWidth="2.6"
              strokeLinecap="round"
            />

            {/* Whiskers */}
            <g stroke="#111111" strokeWidth="2.1" strokeLinecap="round" opacity="0.7">
              <path d="M62 88L45 85" />
              <path d="M61 96L44 98" />
              <path d="M152 88L169 85" />
              <path d="M153 96L170 98" />
            </g>
          </g>
        </g>
      )}

      {pose === "paw-tap" && (
        <g>
          {/* High energetic tail */}
          <g ref={tailRef} style={{ transformOrigin: "145px 128px" }}>
            <path
              d="M145 128C167 120 176 92 170 62C168 50 174 44 182 47"
              stroke="#111111"
              strokeWidth="19"
              strokeLinecap="round"
            />
            <path
              d="M145 128C167 120 176 92 170 62C168 50 174 44 182 47"
              stroke="#F6F6F4"
              strokeWidth="12.2"
              strokeLinecap="round"
            />
          </g>

          {/* Back legs planted */}
          <path
            d="M126 138C136 150 144 163 145 175C146 181 136 184 128 180C122 177 119 166 116 152"
            fill="#EFEFED"
            stroke="#111111"
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M142 134C152 146 161 159 161 172C161 179 151 182 143 178C137 175 133 163 128 148"
            fill="#FFFFFF"
            stroke="#111111"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Crouched playful body */}
          <path
            d="M72 126C76 105 104 98 134 106C150 110 156 125 148 141C140 155 112 158 88 150C74 145 70 136 72 126Z"
            fill="#FFFFFF"
            stroke="#111111"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />

          {/* Supporting front paw */}
          <path
            d="M90 140C86 155 83 167 84 176C85 182 95 184 102 180C107 177 107 166 106 148"
            fill="#FFFFFF"
            stroke="#111111"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Raised playful paw reaching forward-left */}
          <g ref={pawRef} style={{ transformOrigin: "82px 124px" }}>
            <path
              d="M84 126C66 120 44 120 31 124C21 127 21 140 33 141C47 142 68 139 84 136"
              fill="#FFFFFF"
              stroke="#111111"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="31" cy="133" r="3.4" fill="#F9A8D4" />
            <path d="M27 128L25 131" stroke="#111111" strokeWidth="1.9" strokeLinecap="round" />
            {/* Comic tap motion arcs */}
            <g stroke="#111111" strokeWidth="2.4" strokeLinecap="round" opacity="0.62">
              <path d="M16 120L9 114" />
              <path d="M14 131L6 131" />
              <path d="M17 141L10 146" />
            </g>
          </g>

          {/* Happy playful head */}
          <g ref={headRef} style={{ transformOrigin: "82px 98px" }}>
            <path
              d="M44 66L38 28L69 48"
              fill="#FFFFFF"
              stroke="#111111"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <path d="M48 62L44 39L64 51" fill="#FBCFE8" />

            <path
              d="M95 48L125 27L120 66"
              fill="#FFFFFF"
              stroke="#111111"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <path d="M100 50L119 38L115 62" fill="#FBCFE8" />

            <ellipse
              cx="82"
              cy="84"
              rx="44"
              ry="36"
              fill="#FFFFFF"
              stroke="#111111"
              strokeWidth="3.5"
            />

            <circle cx="65" cy="80" r="6.6" fill="#111111" />
            <circle cx="62.8" cy="77.4" r="2.2" fill="#FFFFFF" />
            <circle cx="99" cy="80" r="6.6" fill="#111111" />
            <circle cx="96.8" cy="77.4" r="2.2" fill="#FFFFFF" />

            <ellipse cx="52" cy="91" rx="7.6" ry="4" fill="#FB7185" opacity="0.34" />
            <ellipse cx="112" cy="91" rx="7.6" ry="4" fill="#FB7185" opacity="0.34" />

            <path d="M77.5 89H86.5L82 94Z" fill="#F472B6" />
            <path
              d="M75 96C77 104 87 104 89 96"
              fill="#FCA5A5"
              stroke="#111111"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M72 94.5C75 99 79.5 99 82 94.5C84.5 99 89 99 92 94.5"
              fill="#FFFFFF"
              stroke="#111111"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            <g stroke="#111111" strokeWidth="2.1" strokeLinecap="round" opacity="0.72">
              <path d="M40 85L24 81" />
              <path d="M40 93L24 96" />
              <path d="M124 85L140 81" />
              <path d="M124 93L140 96" />
            </g>
          </g>
        </g>
      )}

      {pose === "nap" && (
        <g>
          {/* Tail tucked snugly around body */}
          <path
            d="M150 156C174 156 184 140 174 128C165 117 148 126 144 142"
            fill="#F6F6F4"
            stroke="#111111"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Curled oval resting body */}
          <path
            d="M42 152C38 112 72 86 116 90C156 94 178 122 174 154C170 174 148 182 110 182C68 182 44 172 42 152Z"
            fill="#FFFFFF"
            stroke="#111111"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Subtle curled back fold */}
          <path
            d="M116 118C136 122 148 134 148 148"
            stroke="#E4E4E7"
            strokeWidth="3.2"
            strokeLinecap="round"
          />

          {/* Tucked sleeping head */}
          <g ref={headRef} style={{ transformOrigin: "82px 136px" }}>
            <path
              d="M46 114L38 80L68 96"
              fill="#FFFFFF"
              stroke="#111111"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <path d="M49 109L44 89L63 99" fill="#FBCFE8" />

            <path
              d="M94 96L122 79L118 114"
              fill="#FFFFFF"
              stroke="#111111"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <path d="M99 98L116 88L113 109" fill="#FBCFE8" />

            <ellipse
              cx="84"
              cy="128"
              rx="42"
              ry="33"
              fill="#FFFFFF"
              stroke="#111111"
              strokeWidth="3.5"
            />

            {/* Peaceful closed eyelids */}
            <path
              d="M60 128C65 135 73 135 78 128"
              stroke="#111111"
              strokeWidth="3.3"
              strokeLinecap="round"
            />
            <path
              d="M90 128C95 135 103 135 108 128"
              stroke="#111111"
              strokeWidth="3.3"
              strokeLinecap="round"
            />

            {/* Soft sleep blush */}
            <ellipse cx="56" cy="137" rx="7.2" ry="3.8" fill="#FB7185" opacity="0.32" />
            <ellipse cx="112" cy="137" rx="7.2" ry="3.8" fill="#FB7185" opacity="0.32" />

            <path d="M81 135H87L84 138.5Z" fill="#F472B6" />
            <path
              d="M77 141.5C80 146 88 146 91 141.5"
              stroke="#111111"
              strokeWidth="2.6"
              strokeLinecap="round"
            />

            <g stroke="#111111" strokeWidth="2" strokeLinecap="round" opacity="0.65">
              <path d="M44 132L29 128" />
              <path d="M44 139L29 142" />
              <path d="M124 132L139 128" />
              <path d="M124 139L139 142" />
            </g>
          </g>

          {/* Tucked front paws under chin */}
          <path
            d="M52 178C56 164 76 162 84 176"
            fill="#FFFFFF"
            stroke="#111111"
            strokeWidth="3.4"
            strokeLinecap="round"
          />
          <path
            d="M92 176C98 164 118 164 126 178"
            fill="#FFFFFF"
            stroke="#111111"
            strokeWidth="3.4"
            strokeLinecap="round"
          />

          {/* Three geometric Z micro-cues (SVG paths, zero <text>) */}
          <g
            ref={zzzRef}
            stroke="#52525B"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M132 76H145L132 90H145" opacity="0.88" />
            <path d="M153 56H164L153 68H164" opacity="0.68" />
            <path d="M170 40H178L170 49H178" opacity="0.48" />
          </g>
        </g>
      )}
    </svg>
  );
}
