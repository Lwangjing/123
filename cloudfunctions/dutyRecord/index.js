const cloud = require("wx-server-sdk");
cloud.init({
  env: "cloud1-d8grrzh8f803ee86c",
});

const db = cloud.database();
const _ = db.command;

// 签到打卡
const checkIn = async (event) => {
  try {
    const { record_id, schedule_id, student_id, student_name, date, duty_type } = event;
    let query = {};

    if (record_id) {
      query = { _id: record_id };
    } else if (schedule_id && student_id) {
      query = { schedule_id, student_id };
    } else if (schedule_id && student_name) {
      query = { schedule_id, student_name };
    } else {
      return { success: false, errMsg: "参数不足，需要 record_id 或 schedule_id + student_id/student_name" };
    }

    const res = await db.collection("duty_records").where(query).get();

    if (res.data.length > 0) {
      await db.collection("duty_records").doc(res.data[0]._id).update({
        data: {
          status: "checked_in",
          check_in_time: db.serverDate(),
          updated_at: db.serverDate(),
        },
      });
    } else if (schedule_id && student_id) {
      // 记录不存在，自动创建
      await db.collection("duty_records").add({
        data: {
          schedule_id,
          student_id,
          student_name: student_name || "",
          date: date || "",
          duty_type: duty_type || "",
          status: "checked_in",
          check_in_time: db.serverDate(),
          created_at: db.serverDate(),
          updated_at: db.serverDate(),
        },
      });
    } else {
      return { success: false, errMsg: "记录不存在，无法签到" };
    }

    return { success: true };
  } catch (e) {
    return { success: false, errMsg: e };
  }
};

// 确认完成值日
const confirmComplete = async (event) => {
  try {
    const { record_id } = event;
    if (!record_id) {
      return { success: false, errMsg: "缺少参数 record_id" };
    }

    await db.collection("duty_records").doc(record_id).update({
      data: {
        status: "completed",
        complete_time: db.serverDate(),
        updated_at: db.serverDate(),
      },
    });

    return { success: true };
  } catch (e) {
    return { success: false, errMsg: e };
  }
};

// 标记缺席
const markAbsent = async (event) => {
  try {
    const { record_id } = event;
    if (!record_id) {
      return { success: false, errMsg: "缺少参数 record_id" };
    }

    await db.collection("duty_records").doc(record_id).update({
      data: {
        status: "absent",
        updated_at: db.serverDate(),
      },
    });

    return { success: true };
  } catch (e) {
    return { success: false, errMsg: e };
  }
};

// 按日期查询记录
const getRecordsByDate = async (event) => {
  try {
    const { date } = event;
    if (!date) {
      return { success: false, errMsg: "缺少参数 date" };
    }

    const res = await db
      .collection("duty_records")
      .where({ date })
      .orderBy("created_at", "asc")
      .get();

    return { success: true, data: res.data };
  } catch (e) {
    return { success: false, errMsg: e };
  }
};

// 查询某学生的所有值日记录
const getRecordsByStudent = async (event) => {
  try {
    const { student_id } = event;
    if (!student_id) {
      return { success: false, errMsg: "缺少参数 student_id" };
    }

    const res = await db
      .collection("duty_records")
      .where({ student_id })
      .orderBy("date", "desc")
      .get();

    return { success: true, data: res.data };
  } catch (e) {
    return { success: false, errMsg: e };
  }
};

// 查询我的值日记录
const getMyRecords = async () => {
  try {
    const wxContext = cloud.getWXContext();
    const openid = wxContext.OPENID;

    const res = await db
      .collection("duty_records")
      .where({ student_id: openid })
      .orderBy("date", "desc")
      .get();

    return { success: true, data: res.data };
  } catch (e) {
    return { success: false, errMsg: e };
  }
};

// 获取值日统计
const getStatistics = async (event) => {
  try {
    const { student_id } = event;

    if (student_id) {
      // 查询单个学生统计
      const records = await db.collection("duty_records").where({ student_id }).get();
      const total = records.data.length;
      const completed = records.data.filter((r) => r.status === "completed").length;
      const absent = records.data.filter((r) => r.status === "absent").length;
      const checkedIn = records.data.filter((r) => r.status === "checked_in").length;
      const completionRate = total > 0 ? ((completed / total) * 100).toFixed(2) + "%" : "0%";

      return {
        success: true,
        data: {
          student_id,
          total,
          completed,
          checkedIn,
          absent,
          completionRate,
        },
      };
    }

    // 查询所有学生统计
    const allRecords = await db.collection("duty_records").get();

    const statsMap = {};
    for (const record of allRecords.data) {
      const sid = record.student_id;
      if (!statsMap[sid]) {
        statsMap[sid] = { student_id: sid, total: 0, completed: 0, checkedIn: 0, absent: 0 };
      }
      statsMap[sid].total++;
      if (record.status === "completed") statsMap[sid].completed++;
      if (record.status === "checked_in") statsMap[sid].checkedIn++;
      if (record.status === "absent") statsMap[sid].absent++;
    }

    const statistics = Object.values(statsMap).map((s) => ({
      ...s,
      completionRate: s.total > 0 ? ((s.completed / s.total) * 100).toFixed(2) + "%" : "0%",
    }));

    return { success: true, data: statistics };
  } catch (e) {
    return { success: false, errMsg: e };
  }
};

// 云函数入口函数
exports.main = async (event, context) => {
  switch (event.type) {
    case "checkIn":
      return await checkIn(event);
    case "confirmComplete":
      return await confirmComplete(event);
    case "markAbsent":
      return await markAbsent(event);
    case "getRecordsByDate":
      return await getRecordsByDate(event);
    case "getRecordsByStudent":
      return await getRecordsByStudent(event);
    case "getMyRecords":
      return await getMyRecords();
    case "getStatistics":
      return await getStatistics(event);
    default:
      return { success: false, errMsg: "未知的 event.type: " + event.type };
  }
};