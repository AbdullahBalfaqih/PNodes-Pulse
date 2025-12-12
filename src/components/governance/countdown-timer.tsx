"use client";

import { useState, useEffect } from 'react';
import { formatDistanceToNowStrict } from 'date-fns';

interface CountdownTimerProps {
    deadline: string;
}

export function CountdownTimer({ deadline }: CountdownTimerProps) {
    const [timeLeft, setTimeLeft] = useState("");

    useEffect(() => {
        const calculateTimeLeft = () => {
            const now = new Date();
            const end = new Date(deadline);
            if (end > now) {
                setTimeLeft(formatDistanceToNowStrict(end));
            } else {
                setTimeLeft("Ended");
            }
        };

        calculateTimeLeft();
        const interval = setInterval(calculateTimeLeft, 1000);

        return () => clearInterval(interval);
    }, [deadline]);

    return <span>{timeLeft}</span>;
}
