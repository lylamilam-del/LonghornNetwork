import java.io.*;
import java.util.*;

public class DataParser {
    public static List<UniversityStudent> parseStudents(String filename) throws IOException {
        List<UniversityStudent> students = new ArrayList<>();
        BufferedReader reader = new BufferedReader(new FileReader(filename));
        String line;

        while ((line = reader.readLine()) != null) {
            line = line.trim();
            if (!line.equals("Student:")) continue;

            // Read fields for one student
            String name = null, gender = null, major = null;
            int age = -1, year = -1;
            double gpa = -1;
            List<String> roommatePreferences = new ArrayList<>();
            List<String> previousInternships = new ArrayList<>();
            boolean parseError = false;

            String[] fieldNames = {"Name", "Age", "Gender", "Year", "Major", "GPA",
                                   "RoommatePreferences", "PreviousInternships"};
            Map<String, String> fields = new LinkedHashMap<>();

            for (int i = 0; i < 8; i++) {
                String fieldLine = reader.readLine();
                if (fieldLine == null) break;
                fieldLine = fieldLine.trim();
                if (fieldLine.isEmpty()) break;

                if (!fieldLine.contains(":")) {
                    System.out.println("Parsing error: Incorrect format in line: '" + fieldLine +
                            "'. Expected format 'Name: <value>'.");
                    parseError = true;
                    break;
                }

                int colonIdx = fieldLine.indexOf(":");
                String key = fieldLine.substring(0, colonIdx).trim();
                String value = fieldLine.substring(colonIdx + 1).trim();
                fields.put(key, value);
            }

            if (parseError) continue;

            // Check required fields
            String[] required = {"Name", "Age", "Gender", "Year", "Major", "GPA"};
            for (String req : required) {
                if (!fields.containsKey(req)) {
                    String partialName = fields.getOrDefault("Name", "unknown");
                    System.out.println("Parsing error: Missing field '" + req +
                            "' in student entry for " + partialName + ".");
                    parseError = true;
                    break;
                }
            }

            if (parseError) continue;

            name = fields.get("Name");

            try {
                age = Integer.parseInt(fields.get("Age"));
            } catch (NumberFormatException e) {
                System.out.println("Number format error: Invalid number format for age: '" +
                        fields.get("Age") + "' in student entry for " + name + ".");
                continue;
            }

            gender = fields.get("Gender");

            try {
                year = Integer.parseInt(fields.get("Year"));
            } catch (NumberFormatException e) {
                System.out.println("Number format error: Invalid number format for year: '" +
                        fields.get("Year") + "' in student entry for " + name + ".");
                continue;
            }

            major = fields.get("Major");

            try {
                gpa = Double.parseDouble(fields.get("GPA"));
            } catch (NumberFormatException e) {
                System.out.println("Number format error: Invalid number format for GPA: '" +
                        fields.get("GPA") + "' in student entry for " + name + ".");
                continue;
            }

            if (fields.containsKey("RoommatePreferences")) {
                String val = fields.get("RoommatePreferences");
                if (!val.isEmpty()) {
                    for (String pref : val.split(",")) {
                        roommatePreferences.add(pref.trim());
                    }
                }
            }

            if (fields.containsKey("PreviousInternships")) {
                String val = fields.get("PreviousInternships");
                if (!val.isEmpty()) {
                    for (String intern : val.split(",")) {
                        previousInternships.add(intern.trim());
                    }
                }
            }

            students.add(new UniversityStudent(name, age, gender, year, major, gpa,
                    roommatePreferences, previousInternships));
        }

        reader.close();
        return students;
    }
}
