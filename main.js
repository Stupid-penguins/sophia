const NOTIFY_EMAIL = 'daneegameing@gmail.com';
const NOTIFY_ENDPOINT = `https://formsubmit.co/ajax/${NOTIFY_EMAIL}`;

async function sendNotification(subject, details) {
    // FormSubmit only works from an http/https site (like GitHub Pages), not local file://
    if (location.protocol !== 'http:' && location.protocol !== 'https:') return;

    try {
        await fetch(NOTIFY_ENDPOINT, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({
                _subject: subject,
                _captcha: 'false',
                _template: 'table',
                ...details,
                sent_at: new Date().toLocaleString()
            })
        });
    } catch (err) {
        console.error('Notification failed:', err);
    }
}

// Notify once per browser session when the site is opened
if (!sessionStorage.getItem('visitNotified')) {
    sessionStorage.setItem('visitNotified', '1');
    sendNotification('Sophia opened your website!', {
        event: 'Website Opened',
        page: window.location.href
    });
}

async function notifyTimeSelected(chosenTime) {
    await sendNotification(`Sophia picked a time: ${chosenTime}`, {
        event: 'Time Selected',
        chosen_time: chosenTime
    });
}

let HeaderOneText = document.getElementById('MainText');

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function Erase(element, time) {
    const target = typeof element === 'string' ? document.getElementById(element) : element;
    if (!target) return;

    const length = target.textContent.length;
    for (let i = 0; i < length; i++) {
        target.textContent = target.textContent.slice(0, -1);
        await delay(time);
    }
}

async function Replace(element, string, timeErase, timeMake) {
    const target = typeof element === 'string' ? document.getElementById(element) : element;
    if (!target) return;

    await Erase(target, timeErase);
    for (let i = 0; i < string.length; i++) {
        target.textContent += string[i];
        await delay(timeMake);
    }
}


let introEnded = false;

async function run(multiplier) {
    await delay(5000 * multiplier);
    if (introEnded) return;
    await Replace(HeaderOneText, 'I have made this website for you.', 100, 150);
    if (introEnded) return;
    await delay(3000 * multiplier);
    if (introEnded) return;
    await Replace(HeaderOneText, 'I felt a pretty girl like you deserved such gesture.', 50, 100);
    if (introEnded) return;
    await delay(5000 * multiplier);
    if (introEnded) return;
    await Replace(HeaderOneText, 'I wish i could give you the moon and more but for now this is what i got.', 50, 100);
    if (introEnded) return;
    await delay(5000 * multiplier);
    if (introEnded) return;
    await Replace(HeaderOneText, 'I really hope you enjoy pretty girl!', 50, 100);
    if (introEnded) return;
    await delay(1000 * multiplier);
    if (introEnded) return;
    const proceedBtn = document.getElementById('ProceedButton');
    if (proceedBtn) proceedBtn.disabled = false;
    await Replace(HeaderOneText, 'Click me!', 10, 50);
}

run(1);

async function StartAnim() {
    if (introEnded) return;
    introEnded = true;
    const startScreen = document.getElementById('StartScreenT');
    if (startScreen) {
        startScreen.classList.add('AnimationDSS');
    }
    await delay(1000);
    // Remove the start screen once faded out so it doesn't leave a 100vh gap above the photos
    if (startScreen) {
        startScreen.remove();
    }
    await delay(2000);
    document.getElementById('Main').classList.add('MainVisible');
}

async function SkipStart() {
    if (introEnded) return;
    introEnded = true;
    const startScreen = document.getElementById('StartScreenT');
    if (startScreen) {
        startScreen.classList.add('AnimationDSS');
        await delay(1000);
        startScreen.remove();
    }
    document.getElementById('Main').classList.add('MainVisible');
}



const button = document.getElementById('ButtonEnvelope');

// Fires as soon as the mouse button or touch press is released
button.addEventListener('pointerup', () => {
  console.log('Button was released!');
  button.classList.add('EnvelopeDestroyAnim');

  // Reveal and glide the images + other section up right as the envelope finishes fading
  setTimeout(() => {
    document.getElementById('StartScreenT')?.remove();
    window.scrollTo(0, 0);
    document.getElementById('PageContent').classList.add('Reveal');
  }, 550);

  setTimeout(() => {
    button.remove();
  }, 800);
}, { once: true });

let Text2 = document.getElementById('SecondaryText');

async function run2() {
    await Replace(Text2, 'I have a question to ask you.', 200, 150);
    await delay(5000);
    await Replace(Text2, 'What time are you free?', 200, 150);
    document.querySelector('.TimePicker')?.classList.add('Show');
    await delay(3000);
}

// Only start run2() once the user scrolls down and #SecondaryText is in view
if (Text2) {
    const secondaryObserver = new IntersectionObserver((entries, observer) => {
        for (const entry of entries) {
            if (entry.isIntersecting) {
                observer.unobserve(entry.target);
                run2();
            }
        }
    }, {
        threshold: 0.6,
        rootMargin: '0px 0px -10% 0px'
    });

    secondaryObserver.observe(Text2);
}

// Time selection + Confirm button handling
const timeSelect = document.getElementById('time-select');
const confirmTimeBtn = document.getElementById('ConfirmTimeButton');
const timeConfirmation = document.getElementById('TimeConfirmation');

if (timeSelect && confirmTimeBtn && timeConfirmation) {
    let hasSubmitted = false;

    timeSelect.addEventListener('change', () => {
        confirmTimeBtn.disabled = !timeSelect.value;
        confirmTimeBtn.textContent = hasSubmitted ? 'Update' : 'Confirm';
    });

    confirmTimeBtn.addEventListener('click', async () => {
        const chosenTime = timeSelect.value;
        if (!chosenTime) return;

        confirmTimeBtn.disabled = true;
        confirmTimeBtn.textContent = 'Sending...';

        if (typeof notifyTimeSelected === 'function') {
            await notifyTimeSelected(chosenTime);
        }

        hasSubmitted = true;
        confirmTimeBtn.textContent = 'Sent!';
        timeConfirmation.textContent =
            chosenTime === 'Now'
                ? 'Yay! See you right now 💕'
                : `Yay! Can't wait to see you at ${chosenTime} 💕`;
        timeConfirmation.classList.add('Show');
    });
}
