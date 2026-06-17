const cloud = require("wx-server-sdk");
cloud.init({
  env: "cloud1-d8grrzh8f803ee86c",
});

const db = cloud.database();
const _ = db.command;

// 自动生成排班
const generateSchedule = async (event) => {
  try {
    const { date, weekday, week_number, duty_types, students_per_duty } = event;

    if (!date || !weekday || !week_number || !duty_types || !students_per_duty) {
      return {
        success: false,
        errMsg: "缺少必要参数",
      };
    }

    // 查询该日期是否已有排班，有则先清除
    const existing = await db.collection("duty_schedules").where({ date }).get();
    if (existing.data.length > 0) {
      const existingIds = existing.data.map(s => s._id);
      await db.collection("duty_records").where({ schedule_id: _.in(existingIds) }).remove();
      for (const s of existing.data) {
        await db.collection("duty_schedules").doc(s._id).remove();
      }
    }

    // 查询所有激活的学生
    const studentsRes = await db.collection("students").where({ is_active: true }).get();
    const students = studentsRes.data;
    if (students.length === 0) {
      return {
        success: false,
        errMsg: "没有可用的学生，请先添加学生",
      };
    }

    const totalNeeded = duty_types.length * students_per_duty;
    if (students.length < totalNeeded) {
      return {
        success: false,
        errMsg: `可用学生不足，需要 ${totalNeeded} 人，当前仅有 ${students.length} 人`,
      };
    }

    // 随机打乱学生数组
    const shuffled = [...students].sort(() => Math.random() - 0.5);

    const schedules = [];
    const dutyRecords = [];
    const now = new Date();
    let studentIndex = 0;

    // 按 duty_types 分配学生
    for (const dutyType of duty_types) {
      const assignedStudents = shuffled.slice(studentIndex, studentIndex + students_per_duty);
      studentIndex += students_per_duty;

      const scheduleData = {
        date,
        weekday,
        week_number,
        duty_type: dutyType,
        student_ids: assignedStudents.map((s) => s._id),
        student_names: assignedStudents.map((s) => s.name),
        group_name: assignedStudents[0]?.group_name || "",
        created_by: "",
        created_at: now,
        updated_at: now,
      };

      const scheduleRes = await db.collection("duty_schedules").add({
        data: scheduleData,
      });

      const scheduleId = scheduleRes._id;
      schedules.push({ _id: scheduleId, ...scheduleData });

      // 为每个被分配的学生创建 duty_records
      for (const student of assignedStudents) {
        dutyRecords.push({
          schedule_id: scheduleId,
          student_id: student._id,
          student_name: student.name,
          date,
          duty_type: dutyType,
          status: "pending",
          created_at: now,
        });
      }
    }

    // 批量写入 duty_records
    if (dutyRecords.length > 0) {
      await db.collection("duty_records").add(dutyRecords);
    }

    return {
      success: true,
      data: {
        schedules,
        recordsCount: dutyRecords.length,
      },
    };
  } catch (e) {
    return {
      success: false,
      errMsg: e,
    };
  }
};

// 按日期查询排班
const getScheduleByDate = async (event) => {
  try {
    const { date } = event;
    if (!date) {
      return {
        success: false,
        errMsg: "缺少日期参数",
      };
    }
    const res = await db.collection("duty_schedules").where({ date }).get();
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

// 按周次查询排班
const getScheduleByWeek = async (event) => {
  try {
    const { week_number } = event;
    if (week_number === undefined) {
      return {
        success: false,
        errMsg: "缺少周次参数",
      };
    }
    const res = await db
      .collection("duty_schedules")
      .where({ week_number })
      .orderBy("date", "asc")
      .get();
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

// 按日期范围查询排班
const getScheduleByDateRange = async (event) => {
  try {
    const { startDate, endDate } = event;
    if (!startDate || !endDate) {
      return {
        success: false,
        errMsg: "缺少起止日期参数",
      };
    }
    const res = await db
      .collection("duty_schedules")
      .where({
        date: _.gte(startDate).and(_.lte(endDate)),
      })
      .orderBy("date", "asc")
      .get();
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

// 编辑单条排班
const updateSchedule = async (event) => {
  try {
    const { _id, student_ids, student_names, group_name, duty_type } = event;
    if (!_id) {
      return {
        success: false,
        errMsg: "缺少排班 _id",
      };
    }
    const updateData = {};
    if (student_ids !== undefined) updateData.student_ids = student_ids;
    if (student_names !== undefined) updateData.student_names = student_names;
    if (group_name !== undefined) updateData.group_name = group_name;
    if (duty_type !== undefined) updateData.duty_type = duty_type;
    updateData.updated_at = new Date();

    await db.collection("duty_schedules").doc(_id).update({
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

// 删除排班（同时删除关联的 duty_records）
const deleteSchedule = async (event) => {
  try {
    const { _id } = event;
    if (!_id) {
      return {
        success: false,
        errMsg: "缺少排班 _id",
      };
    }

    // 删除排班记录
    await db.collection("duty_schedules").doc(_id).remove();

    // 删除关联的 duty_records
    await db.collection("duty_records").where({ schedule_id: _id }).remove();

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

// 初始化数据库集合
const initDatabase = async () => {
  const collections = ['students', 'duty_schedules', 'duty_records', 'duty_templates'];
  const results = [];

  for (const name of collections) {
    try {
      await db.createCollection(name);
      results.push({ collection: name, success: true, action: 'created' });
    } catch (e) {
      // 集合已存在是预期行为
      results.push({ collection: name, success: true, action: 'already_exists' });
    }
  }

  return { success: true, data: results };
};

// 云函数入口函数
exports.main = async (event, context) => {
  switch (event.type) {
    case "generateSchedule":
      return await generateSchedule(event);
    case "getScheduleByDate":
      return await getScheduleByDate(event);
    case "getScheduleByWeek":
      return await getScheduleByWeek(event);
    case "getScheduleByDateRange":
      return await getScheduleByDateRange(event);
    case "updateSchedule":
      return await updateSchedule(event);
    case "deleteSchedule":
      return await deleteSchedule(event);
    case "initDatabase":
      return await initDatabase(event);
  }
};