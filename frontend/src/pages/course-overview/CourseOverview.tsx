import { Title, Button, Group, Stack, Text, SimpleGrid } from "@mantine/core";
import PencilSvg from "./../../assets/pencil.svg?react";
import CourseCard from "../../components/course-card/CourseCard";
import { useDisclosure } from "@mantine/hooks";
import AddCourseModal from "../../components/modals/add-course-modal/AddCourseModal";
import { useQuery } from "@tanstack/react-query";
import { DetailedCourse } from "../../types/types";

const CourseOverview = () => {
  const [
    isAddCourseModalOpen,
    { open: AddCourseModalOpen, close: AddCourseModalClose },
  ] = useDisclosure(false);

  const { data: courses, isError } = useQuery({
    queryKey: ["all-courses"],
    queryFn: () =>
      fetch("http://localhost:5050/course/all")
        .then((res) => res.json())
        .catch((error) => console.error(error)),
  });

  return (
    <>
      <AddCourseModal
        isOpen={isAddCourseModalOpen}
        onClose={AddCourseModalClose}
      />
      <Stack gap={40} pb={100}>
        <Group
          w="100%"
          justify="space-between"
          h="100%"
          mt={30}
          display={"flex"}
        >
          <Title c="black" opacity={"70%"}>
            Course Overview
          </Title>
          <Button
            rightSection={
              <PencilSvg width={"20px"} style={{ marginLeft: "10px" }} />
            }
            p={12}
            h="100%"
            variant="filled"
            onClick={AddCourseModalOpen}
          >
            Add a Course
          </Button>
        </Group>
        {isError ? (
          <Text>
            There was an error loading course information. Try again later!
          </Text>
        ) : (
          <SimpleGrid cols={2} spacing={"xl"}>
            {courses?.map((course: DetailedCourse) => (
              <CourseCard
                key={course.name}
                courseId={course._id}
                name={course.name}
                teacher={course.teacherInfo.name}
                enrollment={course.enrollments}
                description={course.description}
              />
            ))}
          </SimpleGrid>
        )}
      </Stack>
    </>
  );
};

export default CourseOverview;
