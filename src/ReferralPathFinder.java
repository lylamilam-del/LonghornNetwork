import java.util.*;

public class ReferralPathFinder {
    private final StudentGraph graph;

    public ReferralPathFinder(StudentGraph graph) {
        this.graph = graph;
    }

    public List<UniversityStudent> findReferralPath(UniversityStudent start, String targetCompany) {
        // Dijkstra's — stronger connections = lower cost (inverted: cost = 10 - weight)
        Map<UniversityStudent, Integer> dist = new HashMap<>();
        Map<UniversityStudent, UniversityStudent> prev = new HashMap<>();
        PriorityQueue<UniversityStudent> pq = new PriorityQueue<>(
                Comparator.comparingInt(s -> dist.getOrDefault(s, Integer.MAX_VALUE))
        );

        for (UniversityStudent node : graph.getAllNodes()) {
            dist.put(node, Integer.MAX_VALUE);
        }
        dist.put(start, 0);
        pq.add(start);

        UniversityStudent target = null;

        while (!pq.isEmpty()) {
            UniversityStudent current = pq.poll();
            int currentDist = dist.getOrDefault(current, Integer.MAX_VALUE);

            // Check if this node has the target internship (skip the start node)
            if (!current.equals(start) && current.previousInternships.contains(targetCompany)) {
                target = current;
                break;
            }

            for (StudentGraph.Edge edge : graph.getNeighbors(current)) {
                int cost = 10 - edge.weight; // invert: stronger = cheaper
                int newDist = currentDist + cost;
                if (newDist < dist.getOrDefault(edge.neighbor, Integer.MAX_VALUE)) {
                    dist.put(edge.neighbor, newDist);
                    prev.put(edge.neighbor, current);
                    pq.remove(edge.neighbor);
                    pq.add(edge.neighbor);
                }
            }
        }

        if (target == null) {
            System.out.println("No referral path found to company: " + targetCompany);
            return new ArrayList<>();
        }

        // Reconstruct path
        List<UniversityStudent> path = new ArrayList<>();
        for (UniversityStudent cur = target; cur != null; cur = prev.get(cur)) {
            path.add(0, cur);
        }

        System.out.println("Referral path to " + targetCompany + ": " +
                path.stream().map(s -> s.name).reduce((a, b) -> a + " -> " + b).orElse(""));
        return path;
    }
}
