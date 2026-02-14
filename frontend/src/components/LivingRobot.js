import React, { useState, useEffect, useRef } from 'react';
import './LivingRobot.css';

const LivingRobot = ({ state = 'idle', size = 40, className = "" }) => {
    const [eyePosition, setEyePosition] = useState({ x: 0, y: 0 });
    const containerRef = useRef(null);

    useEffect(() => {
        // Track mouse movement only in idle or listening states
        // This prevents conflict with the 'thinking' state eye offset
        if (state !== 'idle' && state !== 'listening') {
            setEyePosition({ x: 0, y: 0 });
            return;
        }

        const handleMouseMove = (e) => {
            if (!containerRef.current) return;

            const rect = containerRef.current.getBoundingClientRect();
            const robotCenterX = rect.left + rect.width / 2;
            const robotCenterY = rect.top + rect.height / 2;

            const deltaX = e.clientX - robotCenterX;
            const deltaY = e.clientY - robotCenterY;

            // Sensitivity and Limit adjusted for 100x100 viewBox
            const limit = 6;
            const sensitivity = 0.02;

            const moveX = Math.max(-limit, Math.min(limit, deltaX * sensitivity));
            const moveY = Math.max(-limit, Math.min(limit, deltaY * sensitivity));

            setEyePosition({ x: moveX, y: moveY });
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, [state]);

    return (
        <div
            className={`robot-container ${state} ${className}`}
            style={{ width: size, height: size }}
            ref={containerRef}
        >
            <svg
                viewBox="0 0 100 100"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="robot-svg"
            >
                {/* Antenna */}
                <path
                    className="robot-antenna"
                    d="M45 35V26H55"
                    stroke="currentColor"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />

                {/* Ears */}
                <rect className="robot-ear robot-ear-l" x="18" y="50" width="8" height="6" rx="2" fill="currentColor" />
                <rect className="robot-ear robot-ear-r" x="74" y="50" width="8" height="6" rx="2" fill="currentColor" />

                {/* Head Body */}
                <rect
                    className="robot-head"
                    x="25" y="35"
                    width="50" height="42"
                    rx="12"
                    stroke="currentColor"
                    strokeWidth="5"
                />

                {/* Dynamic Eyes Group */}
                <g
                    className="robot-eyes"
                    style={{
                        transform: (state === 'idle' || state === 'listening')
                            ? `translate(${eyePosition.x}px, ${eyePosition.y}px)`
                            : undefined
                    }}
                >
                    <rect className="robot-eye robot-eye-l" x="40" y="50" width="4" height="12" rx="2" fill="currentColor" />
                    <rect className="robot-eye robot-eye-r" x="56" y="50" width="4" height="12" rx="2" fill="currentColor" />
                </g>

                <path
                    className="robot-mouth"
                    d="M42 66 Q50 72 58 66"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    fill="none"
                />

                {/* Thinking Bubbles (Hidden by default) */}
                <g className="robot-thinking-dots">
                    <circle cx="75" cy="25" r="3" fill="currentColor" />
                    <circle cx="85" cy="15" r="2" fill="currentColor" />
                </g>
            </svg>
        </div>
    );
};

export default LivingRobot;
