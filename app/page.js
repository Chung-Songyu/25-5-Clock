//// Import libraries and files
'use client';
// React
import React from 'react';
// Bootstrap + SCSS
import 'bootstrap/dist/css/bootstrap.min.css';
import './style.scss';
// Font
import { Akaya_Telivigala } from 'next/font/google';
const akayaTelivigala = Akaya_Telivigala({
    weight: ['400']
});
// Icons
import ArrowUp from './components/Icon_ArrowUp';
import ArrowDown from './components/Icon_ArrowDown';
import Error from './components/Icon_Error';

//// Declare variables
let minuteSecond = [null, null];
// (Interval) Decrease second by 1
let decrementTimer;
// (Interval) Check if period (break/session) has ended
let checkPeriodEnd;
// (Timeout) Fade-out animation for error message
let errorFadeOut;

// Convert seconds into minutes and seconds
const formatMinuteSecond = (time) => {
    if (time >= 60) {
        minuteSecond[0] = Math.floor(time / 60);
        minuteSecond[1] = time - minuteSecond[0] * 60;
    } else {
        minuteSecond[0] = 0;
        minuteSecond[1] = time;
    }
};

//// Break component
class Break extends React.Component {
    render() {
        formatMinuteSecond(this.props.break);
        
        return (
            <div id="break-label" className="me-3">
                <div>Break Length</div>
                <div className="d-flex justify-content-center">
                    <i id="break-increment" onClick={this.props.breakIncrement}><ArrowUp /></i>
                    <div id="break-length" className="mx-3">{minuteSecond[0]}</div>
                    <i id="break-decrement" onClick={this.props.breakDecrement}><ArrowDown /></i>
                </div>
            </div>
        )
    };
}

//// Session component
class Session extends React.Component {
    render() {
        formatMinuteSecond(this.props.session);
        return (
            <div id="session-label" className="ms-3">
                <div>Session Length</div>
                <div className="d-flex justify-content-center">
                    <i id="session-increment" onClick={this.props.sessionIncrement}><ArrowUp /></i>
                    <div id="session-length" className="mx-3">{minuteSecond[0]}</div>
                    <i id="session-decrement" onClick={this.props.sessionDecrement}><ArrowDown /></i>
                </div>
            </div>
        )
    };
}

//// Timer component
class Timer extends React.Component {
    render() {
        formatMinuteSecond(this.props.timer);
        let minute = null;
        let second = null;

        const singleDigitRegex = /^\d$/;
        // If minute is single-digit, add a 0 in front
        if (singleDigitRegex.test(minuteSecond[0])) {
            minute = "0" + minuteSecond[0].toString();
        } else {
            minute = minuteSecond[0];
        }
        // If second is single-digit, add a 0 in front
        if (singleDigitRegex.test(minuteSecond[1])) {
            second = "0" + minuteSecond[1].toString();
        } else {
            second = minuteSecond[1];
        }
        
        return (
            <div id="timer-label" className={`text-center timer ${this.props.period === 'Session' ? 'session-period' : 'break-period'}`}>
                <div>{this.props.period}</div>
                <div id="time-left">{minute}:{second}</div>
            </div>
        )
    };
}

// Buttons component
class Buttons extends React.Component {
    render() {
        return (
            <div className="d-flex mt-3">
                <button id="start_stop" className="me-4" onClick={this.props.updateButton}>Start</button>
                <button id="reset" className="ms-4" onClick={this.props.reset}>Reset</button>
            </div>
        )
    };
}

// Clock component
class Clock extends React.Component {
    constructor(props) {
        super(props);

        // State
        this.state = {
            // 5 min
            break: 300,
            // 25 min
            session: 1500,
            // 25 min
            timer: 1500,
            start: false,
            period: "Session"
        };
        
        // Bind class methods that require the component instance as 'this'
        this.periodEnd = this.periodEnd.bind(this);
        this.countingDown = this.countingDown.bind(this);
    }
    
    // Break arrow up icon clicked
    breakIncrement() {
        if (this.state.break < 3600 && this.state.start === false) {
            // Increase break by 1 min
            this.setState((state) => ({
                break: state.break + 60
            }));

            // Reflect new break duration in timer if current period is "Break"
            if (this.state.period === "Break") {
                this.setState((state) => ({
                    timer: state.break
                }));
            }

        // Break cannot be more than 1 hour
        } else if (this.state.break >= 3600) {
            this.showErrorMessage("Break length cannot be more than 60 min.");
        }
    }
    
    // Break arrow down icon clicked
    breakDecrement() {
        if (this.state.break > 60 && this.state.start === false) {
            // Decrease break by 1 min
            this.setState((state) => ({
                break: state.break - 60
            }));

            // Reflect new break duration in timer if current period is "Break"
            if (this.state.period === "Break") {
                this.setState((state) => ({
                    timer: state.break
                }));
            }

        // Break cannot be less than 1 min
        } else if (this.state.break <= 60) {
            this.showErrorMessage("Break length cannot be less than 1 min.");
        }
    }
    
    // Session arrow up icon clicked
    sessionIncrement() {
        if (this.state.session < 3600 && this.state.start === false) {
            // Increase session by 1 min
            this.setState((state) => ({
                session: state.session + 60
            }));

            // Reflect new session duration in timer if current period is "Session"
            if (this.state.period === "Session") {
                this.setState((state) => ({
                    timer: state.session
                }));
            }

        // Session cannot be more than 1 hour
        } else if (this.state.session >= 3600) {
            this.showErrorMessage("Session length cannot be more than 60 min.");
        }
    }
    
    // Session arrow down icon clicked
    sessionDecrement() {
        if (this.state.session > 60 && this.state.start === false) {
            // Decrease session by 1 min
            this.setState((state) => ({
                session: state.session - 60
            }));

            // Reflect new session duration in timer if current period is "Session"
            if (this.state.period === "Session") {
                this.setState((state) => ({
                    timer: state.session
                }));
            }

        // Session cannot be less than 1 min
        } else if (this.state.session <= 60) {
            this.showErrorMessage("Session length cannot be less than 1 min.");
        }
    }
    
    // Error message (break/session duration attempted to be set beyond limits)
    showErrorMessage(message) {
        const error = document.getElementById("error");
        const errorMessage = document.getElementById("error_message");

        // Fade-out animation
        function animateFadeOut() {
            error.animate(
                [{ opacity: 1 }, { opacity: 0 }],
                {
                    duration: 1000,
                    fill: 'forwards',
                    easing: 'ease-out'
                }

            ).onfinish = () => {
                error.hidden = true;
            }
        }

        // Fade-in animation
        function animateFadeIn() {
            clearTimeout(errorFadeOut);

            error.animate(
                [{ opacity: 0 }, { opacity: 1 }],
                {
                    duration: 0,
                    fill: 'forwards',
                    easing: 'ease-in'
                }

            ).onfinish = () => {
                error.hidden = false;
            }
        }
        
        // Set error message and trigger animations
        errorMessage.innerText = "Error: " + message;
        animateFadeIn();
        errorFadeOut = setTimeout(animateFadeOut, 3000);
    }
    
    // Transition between periods (break/session)
    periodEnd() {
        // Play alarm on period end
        if (this.state.timer === 1) {
            const audio = document.getElementById("beep");
            audio.currentTime = 0;
            audio.play();
            audio.volume = 1;
        }

        if (this.state.timer === 0) {
            // Transition from session to break
            if (this.state.period === "Session") {
                this.setState((state) => ({
                    period: "Break",
                    timer: state.break + 1
                }));

            // Transition from break to session
            } else {
                this.setState((state) => ({
                    period: "Session",
                    timer: state.session + 1
                }));
            }
        }
    }
    
    // Decrease timer by 1
    countingDown() {
        this.setState((state) => ({
            timer: state.timer - 1
        }));
    }
    
    // Define processes involved in counting down the timer
    countdown() {
        // Check if period has ended and the timer should transition to the next period
        checkPeriodEnd = setInterval(this.periodEnd, 1000);
        // Decrease timer by 1
        decrementTimer = setInterval(this.countingDown, 1000);

        // Declare timer has started
        this.setState((state) => ({
            start: true,
        }));
    }
    
    // Pause timer
    pause() {
        // Pause and reset alarm
        const audio = document.getElementById("beep");
        audio.pause();
        audio.currentTime = 0;

        // Declare timer has stopped
        this.setState((state) => ({
            start: false,
        }));

        // Clear count down processes
        clearInterval(checkPeriodEnd);
        clearInterval(decrementTimer);
    }
    
    // Start/Pause button clicked
    updateButton() {
        // Start button clicked
        if (document.getElementById("start_stop").innerText === "Start") {
            document.getElementById("start_stop").innerText = "Pause";
            this.countdown();

        // Pause button clicked
        } else {
            document.getElementById("start_stop").innerText = "Start";
            this.pause();
        }
    }
    
    // Reset button clicked
    reset() {
        // Pause and reset alarm
        const audio = document.getElementById("beep");
        audio.pause();
        audio.currentTime = 0;

        // Clear count down processes
        clearInterval(checkPeriodEnd);
        clearInterval(decrementTimer);

        // Reset start/pause button
        document.getElementById("start_stop").innerText = "Start";

        // Reset state to default values
        this.setState((state) => ({
            // 5 min
            break: 300,
            // 25 min
            session: 1500,
            // 25 min
            timer: 1500,
            start: false,
            period: "Session"
        }));
    }
    
    render() {
        return (
            <div id="container" className="container-fluid vh-100 d-flex flex-column align-items-center justify-content-center">
                <div id="title">Session Timer</div>

                <div className="d-flex">
                    <Break
                        break={this.state.break}
                        breakIncrement={this.breakIncrement.bind(this)}
                        breakDecrement={this.breakDecrement.bind(this)}
                    />
                    <Session
                        session={this.state.session}
                        sessionIncrement={this.sessionIncrement.bind(this)}
                        sessionDecrement={this.sessionDecrement.bind(this)}
                    />
                </div>

                <div id="error" className="mt-2" hidden>
                    <Error /> <span id="error_message"></span>
                </div>

                <Timer
                    period={this.state.period}
                    timer={this.state.timer}
                />

                <Buttons
                    updateButton={this.updateButton.bind(this)}
                    reset={this.reset.bind(this)}
                />
                <audio id="beep" src="/audio/alarm.wav" />
            </div>
        )
    };
}

// "Home" is for the endpoint /.
export default function Home() {
    return (
        <>
            <body className={akayaTelivigala.className}>
                <Clock />
            </body>
        </>
    );
}