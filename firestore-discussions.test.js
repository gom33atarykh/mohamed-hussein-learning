
const fs = require("fs");
const {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails
} = require("@firebase/rules-unit-testing");

const { doc, setDoc, updateDoc, deleteDoc, getDoc } =
  require("firebase/firestore");

async function main() {
  const testEnv = await initializeTestEnvironment({
    projectId: "mohamed-hussein-learning",
    firestore: {
      host: "127.0.0.1",
      port: 8080,
      rules: fs.readFileSync("firestore-discussions.rules", "utf8")
    }
  });

await testEnv.clearFirestore();


  try {
    const admin = testEnv.authenticatedContext("admin1", {
      email: "mohamedgom@gmail.com",
      email_verified: true
    }).firestore();

    const student = testEnv.authenticatedContext("student1", {
      email: "student@example.com",
      email_verified: true
    }).firestore();

    const student2 = testEnv.authenticatedContext("student2", {
      email: "student2@example.com",
      email_verified: true
    }).firestore();

    const board = doc(admin, "discussionBoards", "board1");

    await assertSucceeds(setDoc(board, {
      title: "اختبار لوحة النقاش",
      question: "ما أهمية الموقع الجغرافي؟",
      status: "open",
      createdBy: "admin1"
    }));

    console.log("1- نجح إنشاء لوحة النقاش.");

    const post = doc(student, "discussionBoards", "board1", "posts", "post1");

    await assertSucceeds(setDoc(post, {
      uid: "student1",
      text: "هذه مشاركة تجريبية",
      name: "طالب"
    }));

    console.log("2- نجح نشر مشاركة الطالب.");

    const reply = doc(student2, "discussionBoards", "board1", "posts", "post1", "replies", "reply1");

    await assertSucceeds(setDoc(reply, {
      uid: "student2",
      text: "هذا رد تجريبي",
      name: "طالب آخر"
    }));

    console.log("3- نجح إضافة رد.");

    await assertSucceeds(updateDoc(post, {
      text: "تم تعديل المشاركة"
    }));

    console.log("4- نجح تعديل الطالب لمشاركته.");

const otherStudentPost = doc(student2, "discussionBoards", "board1", "posts", "post1");

await assertFails(updateDoc(otherStudentPost, {
  text: "محاولة تعديل مشاركة طالب آخر"
}));

    console.log("5- نجح منع الطالب الآخر من تعديل المشاركة.");

await assertSucceeds(updateDoc(reply, {
  text: "تم تعديل الرد بواسطة صاحبه"
}));

console.log("نجح تعديل الطالب لرده.");

const otherStudentReply = doc(student, "discussionBoards", "board1", "posts", "post1", "replies", "reply1");

await assertFails(updateDoc(otherStudentReply, {
  text: "محاولة تعديل رد طالب آخر"
}));

console.log("نجح منع الطالب الآخر من تعديل الرد.");


    await assertSucceeds(updateDoc(board, {
      status: "closed"
    }));

    console.log("6- نجح إغلاق اللوحة بواسطة المعلم.");

    await assertFails(setDoc(doc(student, "discussionBoards", "board1", "posts", "post2"), {
      uid: "student1",
      text: "محاولة نشر بعد الإغلاق"
    }));

    console.log("7- نجح منع النشر بعد إغلاق اللوحة.");

await assertFails(updateDoc(post, {
  text: "محاولة تعديل المشاركة بعد الإغلاق"
}));

console.log("9- نجح منع الطالب من تعديل مشاركته بعد الإغلاق.");

await assertFails(updateDoc(reply, {
  text: "محاولة تعديل الرد بعد الإغلاق"
}));

console.log("10- نجح منع الطالب من تعديل رده بعد الإغلاق.");

await assertFails(setDoc(doc(student, "discussionBoards", "board1", "posts", "post1", "replies", "reply2"), {
  uid: "student1",
  text: "محاولة إضافة رد بعد الإغلاق"
}));

console.log("11- نجح منع إضافة رد بعد الإغلاق.");


const adminPost = doc(admin, "discussionBoards", "board1", "posts", "post1");

await assertSucceeds(updateDoc(adminPost, {
  text: "تصحيح المعلم بعد الإغلاق"
}));

    console.log("8- نجح تعديل المعلم للمشاركة بعد الإغلاق.");

await assertSucceeds(updateDoc(board, {
  status: "open"
}));

await assertSucceeds(setDoc(doc(admin, "blockedUsers", "studentBlocked"), {
  reason: "اختبار الحظر"
}));

const blockedStudent = testEnv.authenticatedContext("studentBlocked", {
  email: "blocked@example.com",
  email_verified: true
}).firestore();

await assertFails(getDoc(doc(blockedStudent, "discussionBoards", "board1")));

console.log("12- نجح منع الطالب المحظور من قراءة لوحة النقاش.");

await assertFails(setDoc(doc(blockedStudent, "discussionBoards", "board1", "posts", "blockedPost"), {
  uid: "studentBlocked",
  text: "محاولة نشر طالب محظور"
}));

console.log("13- نجح منع الطالب المحظور من النشر.");

    console.log("اكتملت جميع اختبارات لوحات النقاش.");

  } finally {
    await testEnv.cleanup();
  }
}

main().catch(error => {
  console.error("فشل الاختبار:", error);
  process.exit(1);
});