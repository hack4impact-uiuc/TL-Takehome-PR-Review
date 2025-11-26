import { Modal, TextInput, SimpleGrid, Button, Stack } from "@mantine/core";
import { hasLength, isEmail, useForm } from "@mantine/form";
import { notifications } from "@mantine/notifications";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Teacher } from "../../../types/types";

interface AddTeacherModalProps {
  onClose: () => void;
  isOpen: boolean;
}

const AddTeacherModal = ({ onClose, isOpen }: AddTeacherModalProps) => {
  const queryClient = useQueryClient();

  const form = useForm<Teacher>({
    initialValues: {
      name: "",
      email: "",
    },
    validate: {
      name: hasLength({ min: 2 }, "Name must be at least 2 characters long"),
      email: isEmail("Invalid email"),
    },
  });

  const createTeacher = useMutation({
    mutationFn: async (formData: Teacher) => {
      const response = await fetch(`http://localhost:5050/teacher/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
        }),
      });
      if (!response.ok) {
        if (response.status === 409) {
          form.setFieldError(
            "email",
            "Teacher already exists with this email!"
          );
          throw new Error("Teacher exists with this email");
        }
        if (response.status === 422) {
          form.setFieldError("name", "Teacher already exists with this name!");
          throw new Error("Teacher exists with this name");
        }
        notifications.show({
          message:
            "There was an error in adding the new teacher. Try again later!",
          color: "red",
          autoClose: 4000,
        });
        onClose();
        form.reset();
        throw new Error("Bad Request");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["teacherCourseInfo"] });
      notifications.show({
        message: "Teacher successfully added!",
        color: "green",
        autoClose: 4000,
      });
      onClose();
      form.reset();
    },
  });

  const handleSubmit = (values: Teacher) => {
    createTeacher.mutate(values);
  };

  return (
    <Modal
      opened={isOpen}
      onClose={() => {
        form.reset();
        onClose();
      }}
      title="Add a teacher"
      centered
      size="sm"
      closeOnClickOutside={false}
      closeOnEscape={false}
    >
      <form
        onSubmit={form.onSubmit((values) => {
          handleSubmit(values);
        })}
      >
        <Stack gap={10}>
          <TextInput
            withAsterisk
            label="Teacher Name"
            {...form.getInputProps("name")}
          />
          <TextInput
            withAsterisk
            label="Teacher Email"
            {...form.getInputProps("email")}
          />
          <SimpleGrid cols={2} mt={10}>
            <Button
              variant="outline"
              onClick={() => {
                form.reset();
                onClose();
              }}
            >
              Cancel
            </Button>
            <Button variant="filled" type="submit">
              Confirm
            </Button>
          </SimpleGrid>
        </Stack>
      </form>
    </Modal>
  );
};

export default AddTeacherModal;
