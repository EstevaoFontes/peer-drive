
const MAILPIT_API_URL = "http://localhost:8025/api/v1";

interface MailpitAddress {
    Address: string;
}

interface MailpitMessageSummary {
    ID: string;
    To: MailpitAddress[];
}

interface MailpitMessagesResponse {
    messages: MailpitMessageSummary[];
}

interface MailpitMessage {
    Text: string;
    HTML: string;
}

export async function getRecoveryCodeFromMailpit(
    recipient: string,
    attempts = 10,
    interval = 500,
): Promise<string> {
    for (let attempt = 0; attempt < attempts; attempt++) {
        const messagesResponse = await fetch(
            `${MAILPIT_API_URL}/messages?limit=50`,
        );

        if (!messagesResponse.ok) {
            throw new Error("Failed to fetch Mailpit messages.");
        }

        const data = await messagesResponse.json() as MailpitMessagesResponse;

        const message = data.messages.find((item) =>
            item.To.some(
                (to) =>
                    to.Address.toLowerCase() === recipient.toLowerCase(),
            ),
        );

        if (message) {
            const detailResponse = await fetch(
                `${MAILPIT_API_URL}/message/${message.ID}`,
            );

            if (!detailResponse.ok) {
                throw new Error("Failed to fetch Mailpit email.");
            }

            const email = await detailResponse.json() as MailpitMessage;

            const content = `${email.Text}\n${email.HTML}`;
            const match = content.match(/\b\d{6}\b/);

            if (!match) {
                throw new Error("Recovery code not found in email.");
            }

            return match[0];
        }

        await new Promise((resolve) => setTimeout(resolve, interval));
    }

    throw new Error(
        `No recovery email received for ${recipient}.`,
    );
}
