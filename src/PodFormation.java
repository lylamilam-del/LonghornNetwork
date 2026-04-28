import java.util.*;

public class PodFormation {
    private final StudentGraph graph;

    public PodFormation(StudentGraph graph) {
        this.graph = graph;
    }

    public void formPods(int podSize) {
        Set<UniversityStudent> unvisited = new HashSet<>(graph.getAllNodes());
        List<List<UniversityStudent>> pods = new ArrayList<>();

        while (!unvisited.isEmpty()) {
            // Pick an arbitrary starting node
            UniversityStudent start = unvisited.iterator().next();
            List<UniversityStudent> pod = primMST(start, unvisited, podSize);
            pods.add(pod);
            unvisited.removeAll(pod);
        }

        for (int i = 0; i < pods.size(); i++) {
            List<String> names = new ArrayList<>();
            for (UniversityStudent s : pods.get(i)) names.add(s.name);
            System.out.println("Pod " + (i + 1) + ": " + names);
        }
    }

    // Prim's algorithm — grows a connected pod up to podSize nodes
    private List<UniversityStudent> primMST(UniversityStudent start,
                                             Set<UniversityStudent> unvisited,
                                             int podSize) {
        List<UniversityStudent> pod = new ArrayList<>();
        Set<UniversityStudent> inPod = new HashSet<>();

        // Max-heap: prefer higher connection strength
        PriorityQueue<StudentGraph.Edge> pq = new PriorityQueue<>(
                Comparator.comparingInt((StudentGraph.Edge e) -> e.weight).reversed()
        );

        pod.add(start);
        inPod.add(start);

        for (StudentGraph.Edge e : graph.getNeighbors(start)) {
            if (unvisited.contains(e.neighbor)) pq.add(e);
        }

        while (!pq.isEmpty() && pod.size() < podSize) {
            StudentGraph.Edge best = pq.poll();
            if (inPod.contains(best.neighbor) || !unvisited.contains(best.neighbor)) continue;

            pod.add(best.neighbor);
            inPod.add(best.neighbor);

            for (StudentGraph.Edge e : graph.getNeighbors(best.neighbor)) {
                if (!inPod.contains(e.neighbor) && unvisited.contains(e.neighbor)) {
                    pq.add(e);
                }
            }
        }

        return pod;
    }
}
