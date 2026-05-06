import { useMutation } from "@tanstack/react-query";
import { toast } from "react-hot-toast";
import { updateCurrentUserPassword } from "../../services/apiAuth";

export function useUpdatePassword() {
  const { mutate: updatePassword, isLoading: isUpdatingPassword } = useMutation(
    {
      mutationFn: updateCurrentUserPassword,
      onSuccess: () => {
        toast.success("Password updated successfully");
      },
      onError: (err) => {
        toast.error(err.message);
      },
    },
  );

  return { updatePassword, isUpdatingPassword };
}
