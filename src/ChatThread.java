public class ChatThread implements Runnable {
    private final UniversityStudent sender;
    private final UniversityStudent receiver;
    private final String message;

    public ChatThread(UniversityStudent sender, UniversityStudent receiver, String message) {
        this.sender = sender;
        this.receiver = receiver;
        this.message = message;
    }

    @Override
    public void run() {
        sender.addChatMessage(receiver.name, "[To " + receiver.name + "]: " + message);
        receiver.addChatMessage(sender.name, "[From " + sender.name + "]: " + message);
        System.out.println(sender.name + " -> " + receiver.name + ": " + message);
    }
}
