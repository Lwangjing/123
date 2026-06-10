const cloud = require("wx-server-sdk");
cloud.init({
  env: "cloud1-d8grrzh8f803ee86c",
});

const db = cloud.database();
const _ = db.command;

// 获取学生列表
const getStudentList = async (event) => {
  try {
    const { is_active } = event;
    let query = {};
    if (is_active !== undefined) {
      query.is_active = is_active;
    }
    const res = await db.collection("students").where(query).get();
    return {
      success: true,
      data: res.data,
    };
  } catch (e) {
    return {
      success: false,
      errMsg: e,
    };
  }
};

// 添加单个学生
const addStudent = async (event) => {
  try {
    const { name, gender, student_no, group_name, avatar_url, is_active, remark } = event;
    if (!name) {
      return {
        success: false,
        errMsg: "姓名不能为空",
      };
    }
    const now = new Date();
    await db.collection("students").add({
      data: {
        name,
        gender: gender || "",
        student_no: student_no || "",
        group_name: group_name || "",
        avatar_url: avatar_url || "",
        is_active: is_active !== undefined ? is_active : true,
        remark: remark || "",
        created_at: now,
        updated_at: now,
      },
    });
    return {
      success: true,
    };
  } catch (e) {
    return {
      success: false,
      errMsg: e,
    };
  }
};

// 批量导入学生
const addStudentsBatch = async (event) => {
  try {
    const { students } = event;
    if (!students || !Array.isArray(students) || students.length === 0) {
      return {
        success: false,
        errMsg: "学生列表不能为空",
      };
    }
    const now = new Date();
    const data = students.map((item) => ({
      name: item.name,
      gender: item.gender || "",
      student_no: item.student_no || "",
      group_name: item.group_name || "",
      avatar_url: item.avatar_url || "",
      is_active: item.is_active !== undefined ? item.is_active : true,
      remark: item.remark || "",
      created_at: now,
      updated_at: now,
    }));
    await db.collection("students").add(data);
    return {
      success: true,
    };
  } catch (e) {
    return {
      success: false,
      errMsg: e,
    };
  }
};

// 编辑学生信息
const updateStudent = async (event) => {
  try {
    const { _id, name, gender, student_no, group_name, avatar_url, is_active, remark } = event;
    if (!_id) {
      return {
        success: false,
        errMsg: "缺少学生 _id",
      };
    }
    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (gender !== undefined) updateData.gender = gender;
    if (student_no !== undefined) updateData.student_no = student_no;
    if (group_name !== undefined) updateData.group_name = group_name;
    if (avatar_url !== undefined) updateData.avatar_url = avatar_url;
    if (is_active !== undefined) updateData.is_active = is_active;
    if (remark !== undefined) updateData.remark = remark;
    updateData.updated_at = new Date();

    await db.collection("students").doc(_id).update({
      data: updateData,
    });
    return {
      success: true,
    };
  } catch (e) {
    return {
      success: false,
      errMsg: e,
    };
  }
};

// 删除学生
const deleteStudent = async (event) => {
  try {
    const { _id } = event;
    if (!_id) {
      return {
        success: false,
        errMsg: "缺少学生 _id",
      };
    }
    await db.collection("students").doc(_id).remove();
    return {
      success: true,
    };
  } catch (e) {
    return {
      success: false,
      errMsg: e,
    };
  }
};

// 切换学生 is_active 状态
const toggleActive = async (event) => {
  try {
    const { _id } = event;
    if (!_id) {
      return {
        success: false,
        errMsg: "缺少学生 _id",
      };
    }
    const res = await db.collection("students").doc(_id).get();
    if (!res.data) {
      return {
        success: false,
        errMsg: "学生不存在",
      };
    }
    const currentActive = res.data.is_active;
    await db.collection("students").doc(_id).update({
      data: {
        is_active: !currentActive,
        updated_at: new Date(),
      },
    });
    return {
      success: true,
      data: {
        is_active: !currentActive,
      },
    };
  } catch (e) {
    return {
      success: false,
      errMsg: e,
    };
  }
};

// 云函数入口函数
exports.main = async (event, context) => {
  switch (event.type) {
    case "getStudentList":
      return await getStudentList(event);
    case "addStudent":
      return await addStudent(event);
    case "addStudentsBatch":
      return await addStudentsBatch(event);
    case "updateStudent":
      return await updateStudent(event);
    case "deleteStudent":
      return await deleteStudent(event);
    case "toggleActive":
      return await toggleActive(event);
  }
};