import {
  Modal,
  TextInput,
  Textarea,
  Select,
  SimpleGrid,
  Button,
  Stack,
  NumberInput,
} from "@mantine/core";
import { useForm, isNotEmpty, hasLength } from "@mantine/form";
import { notifications } from "@mantine/notifications";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Course, Teacher } from "../../../types/types";
import { IconChevronDown } from "@tabler/icons-react";

interface EditCourseModalProps {
  onClose: () => void;
  isOpen: boolean;
  courseId: string;
}

const EditCourseModal = ({
  onClose,
  isOpen,
  courseId,
}: EditCourseModalProps) => {
  const queryClient = useQueryClient();

  const form = useForm<Course>({
    initialValues: {
      name: "",
      teacher: "",
      enrollments: 0,
      description: "",
    },
    validate: {
      name: hasLength({ min: 2 }, "Name must be at least 2 characters long"),
      teacher: isNotEmpty("Must select a teacher."),
      enrollments: isNotEmpty("Must provide a value."),
      description: hasLength(
        { min: 2, max: 400 },
        "Description must be between 2 and 400 characters."
      ),
    },
  });

  const { data, isLoading: isCourseDataLoading } = useQuery({
    queryKey: [`course${courseId}`],
    queryFn: async () =>
      fetch(`http://localhost:5050/course/${courseId}`)
        .then((res) => res.json())
        .then((data) => {
          form.setValues({
            name: data[0].name,
            teacher: data[0].teacherInfo.name,
            enrollments: data[0].enrollments,
            description: data[0].description,
          });
          return data;
        })
        .catch((error) => console.error(error)),
  });

  const { data: teachers, isLoading: isTeacherDataLoading } = useQuery({
    queryKey: [`all-teachers`],
    queryFn: async () =>
      fetch(`http://localhost:5050/teacher/all`)
        .then((res) => res.json())
        .catch((error) => console.error(error)),
  });

  const editCourseInfo = useMutation({
    mutationFn: async (formData: Course) => {
      const response = await fetch(
        `http://localhost:5050/course/update/${courseId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...formData,
          }),
        }
      );
      if (!response.ok) {
        if (response.status === 409) {
          form.setFieldError("name", "Course already exists with this name!");
          throw new Error("Course exists with this name");
        }
        notifications.show({
          message: "There was an error in updating the new course!",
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
      queryClient.invalidateQueries({ queryKey: ["all-courses"] });
      queryClient.invalidateQueries({ queryKey: [`course${courseId}`] });
      notifications.show({
        message: "Course information successfully updated!",
        color: "green",
        autoClose: 4000,
      });
      onClose();
    },
  });

  const teacherNamesArray = teachers?.map((teacher: Teacher) => teacher.name);

  const handleSubmit = (values: Course) => {
    teachers.map((teacher: Teacher) => {
      if (teacher.name === values.teacher) {
        values.teacher = teacher._id || "";
      }
    });
    editCourseInfo.mutate(values);
  };

  return (
    <Modal
      opened={isOpen && !isCourseDataLoading && !isTeacherDataLoading}
      onClose={() => {
        form.setValues({
          name: data[0].name,
          teacher: data[0].teacherInfo.name,
          enrollments: data[0].enrollments,
          description: data[0].description,
        });
        onClose();
      }}
      title="Edit course information"
      centered
      size="lg"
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
            label="Course Name"
            {...form?.getInputProps("name")}
            w={"50%"}
          />
          <Select
            withAsterisk
            label="Teacher"
            placeholder="Assign teacher"
            data={teacherNamesArray || []}
            {...form?.getInputProps("teacher")}
            w={"50%"}
            searchable
            checkIconPosition={"right"}
            rightSection={<IconChevronDown width={"18px"} color={"#081018"} />}
          />
          <NumberInput
            withAsterisk
            label="Number of Enrollments"
            {...form?.getInputProps("enrollments")}
            w={"50%"}
            min={0}
            allowDecimal={false}
            allowNegative={false}
            hideControls={true}
          />
          <Textarea
            withAsterisk
            label="Course Description"
            {...form?.getInputProps("description")}
            minRows={3}
            maxRows={3}
            autosize
          />
          <SimpleGrid cols={2} mt={10}>
            <Button
              variant="outline"
              onClick={() => {
                form.setValues({
                  name: data[0].name,
                  teacher: data[0].teacherInfo.name,
                  enrollments: data[0].enrollments,
                  description: data[0].description,
                });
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

export default EditCourseModal;
