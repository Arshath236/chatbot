const API_URL = "https://api-inference.huggingface.co/models/google/flan-t5-base";

// 🔑 PUT YOUR FREE API KEY HERE
const API_KEY = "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";

const crisisKeywords = [
    "suicide", "kill myself", "hurt myself",
    "self harm", "end my life", "die"
];

// Save journal
function saveJournal(user, bot) {
    let journal = JSON.parse(localStorage.getItem("journal")) || [];

    journal.push({
        time: new Date(),
        user: user,
        bot: bot
    });

    localStorage.setItem("journal", JSON.stringify(journal));
}

// Crisis response
function crisisResponse() {
    return `⚠️ You are not alone.

If you're in India:
📞 AASRA: +91-9820466726
📞 Kiran: 1800-599-0019

Please reach out to someone you trust. I'm here to listen too.`;
}

// Main function
async function sendMessage() {
    const inputBox = document.getElementById("userInput");
    const chatBox = document.getElementById("chatBox");

    let userText = inputBox.value;

    if (!userText) return;

    chatBox.innerHTML += `<p class="user"><b>You:</b> ${userText}</p>`;

    // Crisis detection
    if (crisisKeywords.some(word => userText.toLowerCase().includes(word))) {
        let botReply = crisisResponse();
        chatBox.innerHTML += `<p class="bot"><b>Bot:</b> ${botReply}</p>`;
        saveJournal(userText, botReply);
        inputBox.value = "";
        return;
    }

    let prompt = `
You are a compassionate mental health chatbot.

1. Reflect the user's emotion
2. Validate feelings
3. Suggest one small helpful step
4. Ask one gentle question

User: ${userText}
Bot:
`;

    try {
        let response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Authorization": "Bearer " + API_KEY,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ inputs: prompt })
        });

        let data = await response.json();

        let botReply = data[0]?.generated_text || "I'm here for you.";

        chatBox.innerHTML += `<p class="bot"><b>Bot:</b> ${botReply}</p>`;

        saveJournal(userText, botReply);

    } catch (error) {
        chatBox.innerHTML += `<p class="bot">Error connecting to AI.</p>`;
    }

    inputBox.value = "";
}
