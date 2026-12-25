(now) => {
    const messages = [
        ["10:42:08", "bot", "Hello! You are chatting with Harrow Health. What can we help you with?"],
        ["10:42:51", "customer", "I can't upload my physio invoice in the app. It just goes back to the start page"],
        ["10:42:53", "bot", "I am sorry to hear that. Please enter your policy number and I will find someone who can help."],
        ["10:43:20", "customer", "HL20448173"],
        ["10:44:02", "agent", "Good morning Priya, this is Owen. Sorry about the trouble. Which phone do you use, and which version of the app?"],
        ["10:44:47", "customer", "Hi Owen, a Pixel 8, and the app says 8.14.2"],
        ["10:45:30", "agent", "Thank you. Do you see an error message when it goes back to the start page?"],
        ["10:46:12", "customer", "For a second, yes. ERR-50213 upload rejected. The file is a PDF, 3.2 MB, the invoice is for £146.50 from 02/03/2026"],
        ["10:47:05", "agent", "That helps. Can you tell me the email address you log in with? I would like to check that it is linked to the right policy."],
        ["10:47:40", "customer", "priya.raman84@mail.example, but I think I first signed up with p.raman@brightwell-school.example"],
        ["10:49:18", "agent", "I see both. The app is still using the old address, and that one belongs to policy HL19930526, which ended in 2024."],
        ["10:50:03", "customer", "Oh, that was through my old job. The right one is hl 20448173"],
        ["10:51:26", "agent", "Exactly. I have passed this on to our app team as INC0048213. They may want to call you, Ms Raman. Is 07700 900318 still the right number?"],
        ["10:52:09", "customer", "No, that's old too. Please use +44 7700 900 764, or 020 7946 0852 at work until 4pm"],
        ["10:52:58", "agent", "Noted, thank you. Until this is fixed you can send the invoice to claims@harrowhealth.example and we will pay it within 10 working days."],
        ["10:53:31", "customer", "Great, will do. Do I put my name in the subject?"],
        ["10:54:10", "agent", "Yes please, \"Priya Raman, physio invoice\" is perfect. Anything else I can do for you?"],
        ["10:54:36", "customer", "No, that's all. Thanks Owen!"],
        ["10:54:40", "bot", "Thank you for chatting with us, Priya. How did we do today? Reply with a number from 1 to 5."],
        ["10:55:02", "customer", "5"],
    ];

    return {
        getChatTranscript({ caseNumber }) {
            if (caseNumber !== "C-55190") throw new Error("No chat for case " + caseNumber);
            return {
                caseNumber,
                channel: "website",
                customer: { id: "cust_208814", firstName: "Priya", lastName: "Raman" },
                agentName: "Owen",
                startedAt: "2026-03-17T10:42:08+00:00",
                endedAt: "2026-03-17T10:55:02+00:00",
                messages: messages.map(([time, sender, text]) => ({ sentAt: "2026-03-17T" + time + "+00:00", sender, text })),
            };
        },
    };
}
