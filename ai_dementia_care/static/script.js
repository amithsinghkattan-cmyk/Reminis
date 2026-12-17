document.addEventListener("DOMContentLoaded", () => {
    
    // --- 1. DARK MODE TOGGLE ---
    const darkModeBtn = document.getElementById("darkModeToggle");
    darkModeBtn.addEventListener("click", () => {
        document.body.classList.toggle("dark-mode");
    });

    // --- 2. VOICE ASSISTANT (Web Speech API) ---
    const voiceAssistBtn = document.getElementById("voiceAssistBtn");
    window.speakText = function(text) {
        const speech = new SpeechSynthesisUtterance(text);
        speech.lang = 'en-US'; // Can be changed to regional languages like 'hi-IN'
        speech.rate = 0.85; // Slower for elderly comprehension
        window.speechSynthesis.speak(speech);
    };
    
    if(voiceAssistBtn) {
        voiceAssistBtn.addEventListener("click", () => {
            speakText("Hello. I am your cognitive assistant. Navigate using the large buttons on the screen.");
        });
    }

    // --- 3. OFFLINE SUPPORT & SYNC ---
    const statusBanner = document.getElementById("connectionStatus");
    
    function updateOnlineStatus() {
        if (navigator.onLine) {
            statusBanner.className = "status-banner";
            statusBanner.style.display = "none";
            syncOfflineData();
        } else {
            statusBanner.className = "status-banner offline";
            statusBanner.style.display = "block";
            statusBanner.innerText = "You are offline. Data is saved locally.";
        }
    }
    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);

    window.recordGameScore = function(score) {
        const gameData = { activity: "Memory Match", score: score, timestamp: new Date().toISOString() };
        
        if (navigator.onLine) {
            // Send to server
            fetch('/api/sync', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify([gameData])
            }).then(() => checkAdaptiveDifficulty(score));
        } else {
            // Store locally
            let offlineData = JSON.parse(localStorage.getItem("offlineData") || "[]");
            offlineData.push(gameData);
            localStorage.setItem("offlineData", JSON.stringify(offlineData));
            alert("Score saved offline.");
        }
    };

    function syncOfflineData() {
        let offlineData = JSON.parse(localStorage.getItem("offlineData") || "[]");
        if (offlineData.length > 0) {
            fetch('/api/sync', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(offlineData)
            }).then(() => {
                localStorage.removeItem("offlineData");
                console.log("Offline data synced.");
            });
        }
    }

    // --- 4. ADAPTIVE ML INTEGRATION ---
    function checkAdaptiveDifficulty(latestScore) {
        fetch('/api/adaptive-difficulty', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ scores: [latestScore] })
        })
        .then(res => res.json())
        .then(data => {
            const feedbackBox = document.getElementById('adaptive-feedback');
            if(feedbackBox) {
                feedbackBox.innerText = `AI Suggestion: Moving to ${data.suggested_difficulty} mode.`;
                speakText(`Good job. Moving to ${data.suggested_difficulty} mode.`);
            }
        });
    }

    // --- 5. CURSOR-TRIGGERED PARTICLE BACKGROUND ---
    const canvas = document.getElementById("particleCanvas");
    if(canvas) {
        const ctx = canvas.getContext("2d");
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        let particlesArray = [];
        let mouse = { x: null, y: null, radius: 100 };

        window.addEventListener('mousemove', (e) => {
            mouse.x = e.x;
            mouse.y = e.y;
        });

        class Particle {
            constructor(x, y, size, color, weight) {
                this.x = x; this.y = y; this.size = size;
                this.color = color; this.weight = weight;
            }
            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2, false);
                ctx.fillStyle = this.color;
                ctx.fill();
            }
            update() {
                this.size -= 0.05;
                if (this.size < 0) {
                    this.x = (mouse.x + ((Math.random() * 20) - 10));
                    this.y = (mouse.y + ((Math.random() * 20) - 10));
                    this.size = (Math.random() * 5) + 2;
                    this.weight = (Math.random() * 2) - 0.5;
                }
                this.y += this.weight;
                this.weight += 0.2;
                
                // Repel from mouse slightly
                let dx = mouse.x - this.x;
                let dy = mouse.y - this.y;
                let distance = Math.sqrt(dx*dx + dy*dy);
                if(distance < mouse.radius) {
                    this.x -= dx/10;
                    this.y -= dy/10;
                }
            }
        }

        function initParticles() {
            particlesArray = [];
            for (let i = 0; i < 150; i++) {
                let x = Math.random() * canvas.width;
                let y = Math.random() * canvas.height;
                let size = (Math.random() * 5) + 2;
                particlesArray.push(new Particle(x, y, size, 'white', 1));
            }
        }

        function animateParticles() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            for (let i = 0; i < particlesArray.length; i++) {
                particlesArray[i].update();
                particlesArray[i].draw();
            }
            requestAnimationFrame(animateParticles);
        }

        initParticles();
        animateParticles();

        window.addEventListener('resize', () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            initParticles();
        });
    }
});

// Reminder function for index.html
window.playReminder = function() {
    alert("Time to drink a glass of water!");
    speakText("Time to drink a glass of water.");
}