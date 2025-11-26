import { Table, Box, Title, Text, Pagination, Stack } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { TeacherCourse } from "../../types/types";
import { useEffect, useState } from "react";

const FacultyTable = () => {
  const [page, setPage] = useState(1);
  const {
    data: teachers,
    isError,
    refetch,
  } = useQuery({
    queryKey: [`teacherCourseInfo`],
    queryFn: async () =>
      fetch("http://localhost:5050/teacher/teacherCourseInfo" + "?page=" + page)
        .then((res) => res.json())
        .catch((error) => console.error(error)),
  });

  useEffect(() => {
    refetch();
  }, [page, refetch]);

  let rows = null;
  const totalPages = teachers?.totalPages || 1;

  const parseCourseInfo = (courses: [string]) => {
    if (courses.length < 2) {
      return courses;
    }
    const formattedCourses = courses
      .map((value: string, index: number) => `${index + 1}. ${value}`)
      .join("\n");
    return formattedCourses;
  };

  if (!isError) {
    rows = teachers?.teacherInfo.map((teacher: TeacherCourse) => (
      <Table.Tr key={teacher.name}>
        <Table.Td w={"25%"}>
          <Title c="customGray.0" order={4}>
            {teacher.name}
          </Title>
        </Table.Td>
        <Table.Td w={"30%"}>{teacher.email}</Table.Td>
        <Table.Td style={{ whiteSpace: "pre-line" }} w={"30%"}>
          {parseCourseInfo(teacher.courses)}
        </Table.Td>
        <Table.Td w={"15%"}>{teacher.totalEnrollments}</Table.Td>
      </Table.Tr>
    ));
  }

  return (
    <Stack align="center" gap={"30px"}>
      <Box bg={"white"} style={{ borderRadius: "8px" }} w="100%">
        <Table verticalSpacing={"lg"}>
          <Table.Thead>
            <Table.Tr
              style={(theme) => ({
                borderBottom: "1.5px solid",
                borderColor: theme.colors.customBlue[0],
              })}
            >
              <Table.Th>Name</Table.Th>
              <Table.Th>Email</Table.Th>
              <Table.Th>Courses</Table.Th>
              <Table.Th>Total Enrollments</Table.Th>
            </Table.Tr>
          </Table.Thead>
          {!isError && <Table.Tbody>{rows}</Table.Tbody>}
        </Table>
        {isError && (
          <Text p={10}>
            There was an error loading faculty info. Try again later!
          </Text>
        )}
      </Box>
      <Pagination total={totalPages} onChange={setPage} color="customBlue.0" />
    </Stack>
  );
};

export default FacultyTable;
