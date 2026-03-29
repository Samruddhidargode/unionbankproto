import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  useListComplaints, 
  useGetAnalyticsTrends,
  useGetAnalyticsRootCause,
  useGetWordCloud,
  useGetKnowledgeGraph,
  createComplaint,
  respondToComplaint,
  escalateComplaint,
  getComplaint
} from "@workspace/api-client-react";
import { useAppStore } from "@/store/use-store";

// Wrap standard hooks with polling where necessary for the prototype
export function useLiveComplaints() {
  return useListComplaints({
    query: {
      refetchInterval: 5000, // Poll every 5s for the queue
    }
  });
}

export function useLiveTrends() {
  return useGetAnalyticsTrends({
    query: {
      refetchInterval: 3000, // Poll every 3s for live charts
    }
  });
}

export function useComplaintDetail(id: string | null) {
  return useQuery({
    queryKey: ['complaint', id],
    queryFn: () => id ? getComplaint(id) : Promise.reject('No ID'),
    enabled: !!id,
    refetchInterval: 5000
  });
}

export function useComplaintActions() {
  const queryClient = useQueryClient();
  const addAuditLog = useAppStore(state => state.addAuditLog);

  const createMutation = useMutation({
    mutationFn: createComplaint,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/complaints'] });
      addAuditLog('Created Complaint', data.id, `Source: ${data.channel}`);
    }
  });

  const respondMutation = useMutation({
    mutationFn: ({ id, data }: { id: string, data: any }) => respondToComplaint(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/complaints'] });
      queryClient.invalidateQueries({ queryKey: ['complaint', data.id] });
      addAuditLog('Responded', data.id, `Status set to ${data.status}`);
    }
  });

  const escalateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string, data: any }) => escalateComplaint(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/complaints'] });
      queryClient.invalidateQueries({ queryKey: ['complaint', data.id] });
      addAuditLog('Escalated', data.id, `Assigned to specialized team`);
    }
  });

  return {
    create: createMutation,
    respond: respondMutation,
    escalate: escalateMutation
  };
}

export function useLiveRootCause() {
  return useGetAnalyticsRootCause({
    query: { refetchInterval: 30000 }
  });
}

export function useLiveWordCloud() {
  return useGetWordCloud({
    query: { refetchInterval: 30000 }
  });
}

export function useLiveKnowledgeGraph() {
  return useGetKnowledgeGraph({
    query: { staleTime: Infinity }
  });
}
