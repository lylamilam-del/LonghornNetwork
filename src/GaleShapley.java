import java.util.*;

public class GaleShapley {
    public static void assignRoommates(List<UniversityStudent> students) {
        // Build name -> student map for preference lookup
        Map<String, UniversityStudent> nameMap = new HashMap<>();
        for (UniversityStudent s : students) {
            nameMap.put(s.name, s);
        }

        // Reset roommates before running
        for (UniversityStudent s : students) {
            s.setRoommate(null);
        }

        // Queue of students who have preferences but are not yet paired
        Queue<UniversityStudent> unpaired = new LinkedList<>();
        // Track how far each student has gotten in their preference list
        Map<UniversityStudent, Integer> nextProposal = new HashMap<>();

        for (UniversityStudent s : students) {
            if (!s.roommatePreferences.isEmpty()) {
                unpaired.add(s);
                nextProposal.put(s, 0);
            }
        }

        while (!unpaired.isEmpty()) {
            UniversityStudent proposer = unpaired.poll();

            // Skip if already paired
            if (proposer.getRoommate() != null) continue;

            int idx = nextProposal.getOrDefault(proposer, 0);
            if (idx >= proposer.roommatePreferences.size()) continue;

            String targetName = proposer.roommatePreferences.get(idx);
            nextProposal.put(proposer, idx + 1);

            UniversityStudent target = nameMap.get(targetName);
            if (target == null) {
                // Preference references unknown student, keep trying
                unpaired.add(proposer);
                continue;
            }

            if (target.getRoommate() == null) {
                // Target is free — pair them
                proposer.setRoommate(target);
                target.setRoommate(proposer);
            } else {
                // Target is taken — check if target prefers proposer over current roommate
                UniversityStudent current = target.getRoommate();
                if (target.roommatePreferences.isEmpty()) {
                    // Target has no preferences, keep current
                    unpaired.add(proposer);
                } else {
                    int proposerRank = target.roommatePreferences.indexOf(proposer.name);
                    int currentRank = target.roommatePreferences.indexOf(current.name);

                    boolean proposerPreferred = (proposerRank != -1) &&
                            (currentRank == -1 || proposerRank < currentRank);

                    if (proposerPreferred) {
                        // Target prefers proposer — switch
                        current.setRoommate(null);
                        proposer.setRoommate(target);
                        target.setRoommate(proposer);
                        // Re-queue the displaced student if they have more preferences
                        if (nextProposal.getOrDefault(current, 0) < current.roommatePreferences.size()) {
                            unpaired.add(current);
                        }
                    } else {
                        // Target keeps current — proposer tries next
                        if (nextProposal.getOrDefault(proposer, 0) < proposer.roommatePreferences.size()) {
                            unpaired.add(proposer);
                        }
                    }
                }
            }
        }

        // Print results
        System.out.println("\n--- Roommate Assignments ---");
        Set<UniversityStudent> printed = new HashSet<>();
        for (UniversityStudent s : students) {
            if (!printed.contains(s)) {
                if (s.getRoommate() != null) {
                    System.out.println(s.name + " <-> " + s.getRoommate().name);
                    printed.add(s);
                    printed.add(s.getRoommate());
                } else {
                    System.out.println(s.name + " -> Unpaired");
                    printed.add(s);
                }
            }
        }
    }
}
