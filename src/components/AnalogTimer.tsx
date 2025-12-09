import React, { useMemo } from 'react';
import { clsx } from 'clsx';

interface AnalogTimerProps {
    timeLeftSeconds: number; // e.g., 1500 (25 mins)
    className?: string;
}

export const AnalogTimer: React.FC<AnalogTimerProps> = ({
    timeLeftSeconds,
    className,
}) => {
    // Visual Configuration
    // We need enough padding for the numbers.
    // Radius = 100.
    // Numbers at ~140.
    // Size 320 gives center 160, so 160-140 = 20px margin from number to edge. Good.
    const size = 320;
    const center = size / 2;
    const radius = 100;

    const wedgePath = useMemo(() => {
        if (timeLeftSeconds <= 0) return '';

        const totalSecondsInHour = 60 * 60;
        const fraction = Math.min(timeLeftSeconds, totalSecondsInHour) / totalSecondsInHour;
        const angleDeg = fraction * 360;
        const angleRad = (angleDeg * Math.PI) / 180;

        // Coordinates for end of arc (Starting from 12 o'clock clockwise)
        // x = center + r * sin(angle)
        // y = center - r * cos(angle)
        const endX = center + radius * Math.sin(angleRad);
        const endY = center - radius * Math.cos(angleRad);

        const largeArcFlag = angleDeg > 180 ? 1 : 0;

        if (timeLeftSeconds >= totalSecondsInHour) {
            return `M ${center} ${center - radius} A ${radius} ${radius} 0 1 1 ${center} ${center + radius} A ${radius} ${radius} 0 1 1 ${center} ${center - radius}`;
        }

        return `
      M ${center} ${center}
      L ${center} ${center - radius}
      A ${radius} ${radius} 0 ${largeArcFlag} 1 ${endX} ${endY}
      Z
    `;
    }, [timeLeftSeconds, center, radius]);

    const ticksAndNumbers = useMemo(() => {
        return Array.from({ length: 60 }).map((_, i) => {
            const isHour = i % 5 === 0;
            const angle = (i * 6) * (Math.PI / 180);

            const rInner = isHour ? radius + 8 : radius + 12; // Start ticks slightly outside radius
            const rOuter = radius + 20;

            const x1 = center + rInner * Math.sin(angle);
            const y1 = center - rInner * Math.cos(angle);
            const x2 = center + rOuter * Math.sin(angle);
            const y2 = center - rOuter * Math.cos(angle);

            let numberElement = null;
            if (isHour) {
                const rText = radius + 35;
                const tx = center + rText * Math.sin(angle);
                const ty = center - rText * Math.cos(angle);
                const num = i === 0 ? 60 : i;

                numberElement = (
                    <text
                        x={tx}
                        y={ty}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fontSize="13"
                        fontWeight="600"
                        fill="#525252" // Neutral-600
                        className="font-inter"
                    >
                        {num}
                    </text>
                );
            }

            return (
                <React.Fragment key={i}>
                    <line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke="black"
                        strokeWidth={isHour ? 2 : 1}
                        opacity={isHour ? 0.6 : 0.2}
                        strokeLinecap="round"
                    />
                    {numberElement}
                </React.Fragment>
            );
        });
    }, [center, radius]);

    return (
        <div className={clsx("relative flex items-center justify-center", className)}>
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
                {/* White background circle */}
                <circle cx={center} cy={center} r={radius} fill="white" className="drop-shadow-sm" />

                {/* Ticks and Numbers */}
                {ticksAndNumbers}

                {/* Dynamic Wedge (Red) */}
                <path d={wedgePath} fill="#ff3b30" className="transition-all duration-1000 ease-linear mix-blend-multiply opacity-90" />

                {/* Seconds Hand (Custom styled, thinner, red) */}
                {timeLeftSeconds >= 60 && (
                    <line
                        x1={center}
                        y1={center}
                        x2={center + (radius - 10) * Math.sin(2 * Math.PI * (timeLeftSeconds / 60))}
                        y2={center - (radius - 10) * Math.cos(2 * Math.PI * (timeLeftSeconds / 60))}
                        stroke="#ff4d4d"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        className="transition-all duration-1000 ease-linear"
                    />
                )}

                {/* Center Dot */}
                <circle cx={center} cy={center} r="3" fill="#1a1a1a" />

                {/* V3.9 Digital Countdown Overlay (< 60s) */}
                {timeLeftSeconds > 0 && timeLeftSeconds < 60 && (
                    <text
                        x={center}
                        y={center + 60} // Positioned at bottom half
                        textAnchor="middle"
                        className="text-2xl font-mono font-bold fill-gray-400/80 tracking-widest animate-pulse"
                        style={{ fontSize: '24px' }} // Explicit size for SVG
                    >
                        0:{timeLeftSeconds.toString().padStart(2, '0')}
                    </text>
                )}
            </svg>
        </div>
    );
};
