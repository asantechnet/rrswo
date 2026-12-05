export const authMessages = {
  en: {
    layout: {
      uiOnly: "Frontend preview — authentication is not connected yet.",
      language: "Choose language",
    },
    common: {
      email: "Email address",
      emailPlaceholder: "admin@example.org",
      password: "Password",
      newPassword: "New password",
      confirmPassword: "Confirm new password",
      showPassword: "Show password",
      hidePassword: "Hide password",
      loading: "Loading",
      backToLogin: "Back to login",
      requestNewLink: "Request a new reset link",
      uiOnlyTitle: "Frontend-only preview",
      notConnected:
        "This action is ready for the future API but is not connected in this preview.",
      emailRequired: "Enter an email address.",
      emailInvalid: "Enter a valid email address.",
      passwordRequired: "Enter a password.",
      passwordMinimum: "Use at least 8 characters.",
      confirmRequired: "Confirm the new password.",
      passwordsMatch: "Passwords must match.",
    },
    login: {
      eyebrow: "Administrator access",
      title: "Welcome back",
      description: "Sign in to manage approved RRSWO website content.",
      remember: "Remember this device",
      rememberHelp:
        "This option will be connected when administrator sessions are implemented.",
      forgot: "Forgot password?",
      success: "You are now signed in.",
      submit: "Sign in",
      submitting: "Checking access",
      demoErrorTitle: "Sign-in was not accepted",
      demoErrorDescription:
        "UI demonstration only. A future server response will provide this feedback after a failed sign-in.",
      demoLockedTitle: "Sign-in is temporarily unavailable",
      demoLockedDescription:
        "UI demonstration only. A future server response may show a temporary lockout here.",
    },
    forgot: {
      eyebrow: "Password recovery",
      title: "Reset your password",
      description: "Enter the administrator email address to begin recovery.",
      submit: "Request reset link",
      submitting: "Preparing request",
      confirmationTitle: "Check your inbox when recovery is connected",
      confirmationDescription:
        "If an administrator account matches this address, reset instructions would be sent. This preview has not sent an email or checked the address.",
      tryAnother: "Use a different email",
    },
    reset: {
      eyebrow: "Set a new password",
      title: "Choose a new password",
      description: "Use a strong password that you do not use elsewhere.",
      submit: "Update password",
      submitting: "Preparing update",
      missingTitle: "Reset link is incomplete",
      missingDescription:
        "This page needs a reset token in its URL. No token has been checked by this frontend preview.",
      invalidTitle: "This reset link cannot be used",
      invalidDescription:
        "UI demonstration only. An expired or invalid link will be confirmed by the future backend.",
      successTitle: "Password reset demonstration",
      successDescription:
        "UI demonstration only. No password was changed by this frontend preview.",
    },
  },
  fa: {
    layout: {
      uiOnly: "پیش‌نمایش فرانت‌اند — ورود هنوز وصل نشده است.",
      language: "انتخاب زبان",
    },
    common: {
      email: "آدرس ایمیل",
      emailPlaceholder: "admin@example.org",
      password: "رمز عبور",
      newPassword: "رمز عبور جدید",
      confirmPassword: "تأیید رمز عبور جدید",
      showPassword: "نمایش رمز عبور",
      hidePassword: "پنهان کردن رمز عبور",
      loading: "در حال بارگذاری",
      backToLogin: "بازگشت به ورود",
      requestNewLink: "درخواست پیوند تازه",
      uiOnlyTitle: "پیش‌نمایش فرانت‌اند",
      notConnected:
        "این اقدام برای API آینده آماده است، اما در این پیش‌نمایش وصل نشده است.",
      emailRequired: "آدرس ایمیل را وارد کنید.",
      emailInvalid: "یک آدرس ایمیل معتبر وارد کنید.",
      passwordRequired: "رمز عبور را وارد کنید.",
      passwordMinimum: "حداقل ۸ نویسه وارد کنید.",
      confirmRequired: "رمز عبور جدید را تأیید کنید.",
      passwordsMatch: "رمزهای عبور باید یکسان باشند.",
    },
    login: {
      eyebrow: "دسترسی مدیر",
      title: "خوش آمدید",
      description: "برای مدیریت محتوای تأییدشده وب‌سایت RRSWO وارد شوید.",
      remember: "این دستگاه را به یاد بسپار",
      rememberHelp: "این گزینه پس از پیاده‌سازی نشست مدیر وصل خواهد شد.",
      forgot: "رمز عبور را فراموش کرده‌اید؟",
      success: "شما وارد شدید.",
      submit: "ورود",
      submitting: "بررسی دسترسی",
      demoErrorTitle: "ورود پذیرفته نشد",
      demoErrorDescription:
        "فقط نمایش رابط است. پاسخ سرور آینده این بازخورد را پس از ورود ناموفق ارائه می‌کند.",
      demoLockedTitle: "ورود موقتاً در دسترس نیست",
      demoLockedDescription:
        "فقط نمایش رابط است. پاسخ سرور آینده ممکن است محدودیت موقت را در اینجا نشان دهد.",
    },
    forgot: {
      eyebrow: "بازیابی رمز عبور",
      title: "رمز عبور خود را بازنشانی کنید",
      description: "برای آغاز بازیابی، ایمیل مدیر را وارد کنید.",
      submit: "درخواست پیوند بازنشانی",
      submitting: "آماده‌سازی درخواست",
      confirmationTitle: "پس از وصل‌شدن بازیابی، صندوق ایمیل را بررسی کنید",
      confirmationDescription:
        "اگر حساب مدیر با این آدرس مطابقت داشته باشد، دستورالعمل بازنشانی ارسال می‌شود. این پیش‌نمایش ایمیلی نفرستاده و آدرس را بررسی نکرده است.",
      tryAnother: "استفاده از ایمیل دیگر",
    },
    reset: {
      eyebrow: "تنظیم رمز عبور تازه",
      title: "یک رمز عبور تازه انتخاب کنید",
      description:
        "از رمز عبور قوی استفاده کنید که در جای دیگر به‌کار نمی‌برید.",
      submit: "به‌روزرسانی رمز عبور",
      submitting: "آماده‌سازی به‌روزرسانی",
      missingTitle: "پیوند بازنشانی کامل نیست",
      missingDescription:
        "این صفحه به نشانه بازنشانی در URL نیاز دارد. هیچ نشانه‌ای توسط این پیش‌نمایش بررسی نشده است.",
      invalidTitle: "این پیوند بازنشانی قابل استفاده نیست",
      invalidDescription:
        "فقط نمایش رابط است. پیوند منقضی یا نامعتبر توسط بک‌اند آینده تأیید می‌شود.",
      successTitle: "نمایش بازنشانی رمز عبور",
      successDescription:
        "فقط نمایش رابط است. در این پیش‌نمایش هیچ رمز عبوری تغییر نکرده است.",
    },
  },
  ps: {
    layout: {
      uiOnly: "د مخکینۍ برخې ننداره — ننوتل لا نه دي نښلول شوي.",
      language: "ژبه وټاکئ",
    },
    common: {
      email: "برېښنالیک پته",
      emailPlaceholder: "admin@example.org",
      password: "پټنوم",
      newPassword: "نوی پټنوم",
      confirmPassword: "نوی پټنوم تایید کړئ",
      showPassword: "پټنوم ښکاره کړئ",
      hidePassword: "پټنوم پټ کړئ",
      loading: "بارېږي",
      backToLogin: "ننوتلو ته ستنېدل",
      requestNewLink: "د نوي پټنوم-بدلون تړون غوښتنه",
      uiOnlyTitle: "د مخکینۍ برخې ننداره",
      notConnected:
        "دا کړنه د راتلونکې API لپاره چمتو ده، خو په دې ننداره کې نه ده نښلول شوې.",
      emailRequired: "برېښنالیک پته ولیکئ.",
      emailInvalid: "یو باوري برېښنالیک پته ولیکئ.",
      passwordRequired: "پټنوم ولیکئ.",
      passwordMinimum: "لږ تر لږه ۸ توري وکاروئ.",
      confirmRequired: "نوی پټنوم تایید کړئ.",
      passwordsMatch: "پټنومونه باید یو شان وي.",
    },
    login: {
      eyebrow: "د مدیر لاسرسی",
      title: "بیا ښه راغلاست",
      description:
        "د RRSWO د وېب‌پاڼې د تایید شوې منځپانګې د اداره کولو لپاره ننوځئ.",
      remember: "دا وسیله په یاد وساتئ",
      rememberHelp: "دا اختیار به د مدیر د ناستې له پلي کېدو وروسته ونښلول شي.",
      forgot: "پټنوم مو هېر کړی؟",
      success: "تاسو ننوتلي یاست.",
      submit: "ننوتل",
      submitting: "لاسرسی کتل کېږي",
      demoErrorTitle: "ننوتل ونه منل شول",
      demoErrorDescription:
        "یوازې د کارن‌برخې ننداره ده. راتلونکی سرور ځواب به دا خبرتیا د ناکام ننوتلو وروسته وړاندې کړي.",
      demoLockedTitle: "ننوتل لنډمهاله شتون نه لري",
      demoLockedDescription:
        "یوازې د کارن‌برخې ننداره ده. د راتلونکي سرور ځواب ښايي دلته لنډمهاله بندیز وښيي.",
    },
    forgot: {
      eyebrow: "د پټنوم بېرته ترلاسه کول",
      title: "خپل پټنوم بیا وټاکئ",
      description: "د بېرته ترلاسه کولو د پیل لپاره د مدیر برېښنالیک ولیکئ.",
      submit: "د بیاټاکلو تړون وغواړئ",
      submitting: "غوښتنه چمتو کېږي",
      confirmationTitle:
        "کله چې بېرته ترلاسه کول ونښلول شي، خپل برېښنالیک وګورئ",
      confirmationDescription:
        "که د مدیر حساب له دې پتې سره برابر وي، د بیاټاکلو لارښوونې به واستول شي. دې نندارې برېښنالیک نه دی لېږلی او پته یې نه ده کتلې.",
      tryAnother: "بل برېښنالیک وکاروئ",
    },
    reset: {
      eyebrow: "نوی پټنوم وټاکئ",
      title: "نوی پټنوم غوره کړئ",
      description: "یو پیاوړی پټنوم وکاروئ چې بل ځای یې نه کاروئ.",
      submit: "پټنوم نوی کړئ",
      submitting: "نوی کول چمتو کېږي",
      missingTitle: "د بیاټاکلو تړون بشپړ نه دی",
      missingDescription:
        "دا پاڼه په URL کې د بیاټاکلو نښې ته اړتیا لري. دې نندارې هېڅ نښه نه ده ارزولې.",
      invalidTitle: "دا د بیاټاکلو تړون نه شي کارېدلی",
      invalidDescription:
        "یوازې د کارن‌برخې ننداره ده. زوړ یا ناسم تړون به راتلونکی بیک‌اند تایید کړي.",
      successTitle: "د پټنوم بیاټاکلو ننداره",
      successDescription:
        "یوازې د کارن‌برخې ننداره ده. په دې ننداره کې هېڅ پټنوم نه دی بدل شوی.",
    },
  },
};
