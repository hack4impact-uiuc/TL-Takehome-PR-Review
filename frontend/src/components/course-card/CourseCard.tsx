import { Title, Button, Group, Stack, Text, Box } from "@mantine/core";
import UserSvg from "./../../assets/user.svg?react";
import BookSvg from "./../../assets/book.svg?react";
import PencilSvg from "./../../assets/pencil.svg?react";
import { useDisclosure } from "@mantine/hooks";
import EditCourseModal from "../modals/edit-course-modal/EditCourseModal";

interface CourseCardProps {
  name: string;
  enrollment: number;
  teacher: string;
  description: string;
  courseId: string;
}

const CourseCard = ({
  name,
  enrollment,
  teacher,
  description,
  courseId,
}: CourseCardProps) => {
  const [
    isEditCourseModalOpen,
    { open: EditCourseModalOpen, close: EditCourseModalClose },
  ] = useDisclosure(false);

  return (
    <>
      <EditCourseModal
        isOpen={isEditCourseModalOpen}
        onClose={EditCourseModalClose}
        courseId={courseId}
      />
      <Box
        style={{ background: "white", padding: "15px", borderRadius: "10px" }}
      >
        <Stack h="100%" justify="flex-start">
          <Group w="100%" justify="space-between" display={"flex"}>
            <Title c="black" order={3}>
              {name}
            </Title>

            <Button
              rightSection={
                <PencilSvg width={"15px"} style={{ marginLeft: "2px" }} />
              }
              p={7}
              variant="filled"
              onClick={EditCourseModalOpen}
            >
              Edit
            </Button>
          </Group>
          <Group>
            <BookSvg color="#5683D9" />
            <Text>{enrollment} Students</Text>
          </Group>
          <Group>
            <UserSvg stroke="#5683D9" />
            <Text>{teacher}</Text>
          </Group>
          <Text mt="md" fz={"16px"}>
            {description}
          </Text>
        </Stack>
      </Box>
    </>
  );
};

export default CourseCard;
