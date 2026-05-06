import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { updateSetting as updateSettingApi } from "../../services/apiSettings";

export function useUpdateSetting() {
  const queryClient = useQueryClient();

  const { mutate: updateSetting, isLoading: isUpdating } = useMutation({
    mutationFn: updateSettingApi,
    onSuccess: (updatedSettings) => {
      toast.success("Setting successfully edited");
      queryClient.setQueryData(["settings"], updatedSettings);
    },
    onError: (err) => toast.error(err.message),
  });

  return { isUpdating, updateSetting };
}
