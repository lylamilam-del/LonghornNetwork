import java.util.*;

public class UniversityStudent extends Student {
    private UniversityStudent roommate;
    private List<UniversityStudent> friends;
    private Map<String, List<String>> chatHistory; // key: other student's name

    public UniversityStudent(String name, int age, String gender, int year,
                             String major, double gpa,
                             List<String> roommatePreferences,
                             List<String> previousInternships) {
        this.name = name;
        this.age = age;
        this.gender = gender;
        this.year = year;
        this.major = major;
        this.gpa = gpa;
        this.roommatePreferences = new ArrayList<>(roommatePreferences);
        this.previousInternships = new ArrayList<>(previousInternships);
        this.friends = new ArrayList<>();
        this.chatHistory = new HashMap<>();
    }

    @Override
    public int calculateConnectionStrength(Student other) {
        if (!(other instanceof UniversityStudent)) return 0;
        UniversityStudent o = (UniversityStudent) other;
        int strength = 0;

        if (this.roommate != null && this.roommate.equals(o)) strength += 4;

        for (String internship : this.previousInternships) {
            if (!internship.equals("None") && o.previousInternships.contains(internship)) {
                strength += 3;
            }
        }

        if (this.major.equals(o.major)) strength += 2;
        if (this.age == o.age) strength += 1;

        return strength;
    }

    public UniversityStudent getRoommate() {
        return roommate;
    }

    public void setRoommate(UniversityStudent roommate) {
        this.roommate = roommate;
    }

    public synchronized void addFriend(UniversityStudent student) {
        if (!friends.contains(student)) {
            friends.add(student);
        }
    }

    public List<UniversityStudent> getFriends() {
        return friends;
    }

    public synchronized void addChatMessage(String otherName, String message) {
        chatHistory.computeIfAbsent(otherName, k -> new ArrayList<>()).add(message);
    }

    public List<String> getChatHistory(String otherName) {
        return chatHistory.getOrDefault(otherName, Collections.emptyList());
    }

    public Map<String, List<String>> getAllChatHistory() {
        return chatHistory;
    }

    @Override
    public boolean equals(Object obj) {
        if (this == obj) return true;
        if (!(obj instanceof UniversityStudent)) return false;
        return this.name.equals(((UniversityStudent) obj).name);
    }

    @Override
    public int hashCode() {
        return name.hashCode();
    }

    @Override
    public String toString() {
        return String.format("UniversityStudent{name='%s', age=%d, gender'%s', year=%d, " + 
        "major='%s', GPA=%.1f, roommatePreferences=%s, previousInternships=%s}",
                name, age, gender, year, major, gpa, roommatePreferences, previousInternships);
    }
}