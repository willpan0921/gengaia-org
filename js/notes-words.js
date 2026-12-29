/* ==========================================================================
   GenGaia: js/notes-words.js
   The words of the three lists in five languages: English, Chinese, Spanish, French, Arabic.
     notes      Field Notes. The words that sessions and projects do not have below are taken from here too (Sort, Newest first ...)
     sessions   "Our sessions" on the Circle page
     projects   the Gaia Repository on the Incubator page
   The English descriptions are not here: they are in index.html (search for "notes__intro").
   The entries themselves are in js/notes.js.
   ========================================================================== */
window.NOTES_WORDS = {
  /* the English names in "Cite this" */
  series: { notes: 'Field Notes', sessions: 'The Circle, Our Sessions', projects: 'Gaia Repository' },

  notes: {
    en: {
      contents: 'Contents',
      cover: 'Cover',
      page: 'page {n} of {all}',
      previous: 'Previous page',
      next: 'Next page',
      cite: 'Cite this',
      citeStyle: 'Citation style',
      copy: 'Copy',
      copied: 'Copied',
      comments: 'Comments',
      commentsNone: 'No comments yet. Yours can be the first.',
      commentsWait: 'Loading the comments.',
      commentsFailed: 'The comments could not be loaded.',
      commentName: 'First name or nickname',
      commentText: 'Your comment',
      commentNameMissing: 'Please write a first name or a nickname.',
      commentTextMissing: 'Please write your comment.',
      commentSend: 'Send comment',
      commentRule: 'Everyone can read your comment here. Please leave out last names, addresses, and anything private.',
      commentSending: 'Sending.',
      commentDone: 'Thank you. Your comment is on the page now.',
      commentWaits: 'Thank you. We will read your comment before it appears here.',
      commentFailed: 'That did not work. Please try again, or write to gengaia.org@gmail.com.',
      commentMail: 'Your email app should open now, with your comment ready. Press send there. If nothing opens, write to gengaia.org@gmail.com.',
      title: 'Field Notes', search: 'Search title, place, or theme…', searchLabel: 'Search the field notes',
      sort: 'Sort', newest: 'Newest first', oldest: 'Oldest first', az: 'A–Z by title', language: 'Language',
      empty: 'The first note from the field will appear here.', none: 'No note matches your search.',
      one: '1 note', many: '{n} notes', back: 'All field notes', by: 'By {name}'
    },
    zh: {
      contents: '目录',
      cover: '封面',
      page: '第 {n} 页，共 {all} 页',
      previous: '上一页',
      next: '下一页',
      cite: '引用本文',
      citeStyle: '引用格式',
      copy: '复制',
      copied: '已复制',
      comments: '评论',
      commentsNone: '还没有评论。欢迎写下第一条。',
      commentsWait: '正在加载评论。',
      commentsFailed: '评论无法加载。',
      commentName: '名字或昵称',
      commentText: '你的评论',
      commentNameMissing: '请写下名字或昵称。',
      commentTextMissing: '请写下你的评论。',
      commentSend: '发送评论',
      commentRule: '你的评论所有人都能看到。请不要写姓氏、地址或任何私人信息。',
      commentSending: '正在发送。',
      commentDone: '谢谢你。你的评论已经显示在页面上。',
      commentWaits: '谢谢你。我们会先阅读你的评论，然后它才会显示在这里。',
      commentFailed: '没有发送成功。请再试一次，或写信到 gengaia.org@gmail.com。',
      commentMail: '你的邮件应用现在应该会打开，评论已经写好，请在那里按发送。如果没有打开，请写信到 gengaia.org@gmail.com。',
      title: '田野笔记', search: '搜索标题、地点或主题…', searchLabel: '搜索田野笔记',
      sort: '排序', newest: '最新在前', oldest: '最早在前', az: '按标题排序', language: '语言',
      empty: '第一篇来自田野的笔记将会出现在这里。', none: '没有找到符合的笔记。',
      one: '1 篇笔记', many: '{n} 篇笔记', back: '所有田野笔记', by: '作者：{name}',
      intro: [
        '《田野笔记》是由 GenGaia 创始人 William Pan 主编的专栏。它以哲学的视角，探讨人文系统如何与我们周围的世界相互交织：从科技与环境，到战争与和平、地缘政治和国际关系。',
        '田野笔记，是人们停下脚步、留意周围时写下的文字：观察、测量、记录、反思。几乎从有文字开始，人们就在写这样的笔记。4500 多年前，埃及一位名叫梅勒（Merer）的工头，记下了他的队伍为大金字塔运送石料的行程。在巴比伦，书吏把星象、天气、河水和大麦的价格并排记录下来。在莱斯沃斯岛，哲学家亚里士多德研究一处潟湖中的生物，并写下他的发现。他们都以各自的方式，问着同一个问题：外面的世界里有什么？',
        '今天，人们仍在这样追问。生物学家记录动物如何活动。考古学家画下从地里出土的东西。民族志学者写下一个社群如何生活。哲学家在想法溜走之前把它抓住。',
        '在这里，“田野”就是广阔世界中的一切。这个专栏通过亲身实践和细致观察走进田野，记录正在发生的事，追问为什么，并分析它对我们如何在这个星球上共同生活意味着什么。每一篇，都是一则来自田野的笔记。'
      ]
    },
    es: {
      contents: 'Índice',
      cover: 'Cubierta',
      page: 'página {n} de {all}',
      previous: 'Página anterior',
      next: 'Página siguiente',
      cite: 'Citar este texto',
      citeStyle: 'Estilo de cita',
      copy: 'Copiar',
      copied: 'Copiado',
      comments: 'Comentarios',
      commentsNone: 'Todavía no hay comentarios. El tuyo puede ser el primero.',
      commentsWait: 'Cargando los comentarios.',
      commentsFailed: 'No se pudieron cargar los comentarios.',
      commentName: 'Nombre de pila o apodo',
      commentText: 'Tu comentario',
      commentNameMissing: 'Escribe un nombre de pila o un apodo.',
      commentTextMissing: 'Escribe tu comentario.',
      commentSend: 'Enviar comentario',
      commentRule: 'Todo el mundo podrá leer tu comentario aquí. No escribas apellidos, direcciones ni nada privado.',
      commentSending: 'Enviando.',
      commentDone: 'Gracias. Tu comentario ya está en la página.',
      commentWaits: 'Gracias. Leeremos tu comentario antes de que aparezca aquí.',
      commentFailed: 'No funcionó. Inténtalo de nuevo o escribe a gengaia.org@gmail.com.',
      commentMail: 'Tu aplicación de correo debería abrirse ahora con el comentario listo. Pulsa enviar allí. Si no se abre nada, escribe a gengaia.org@gmail.com.',
      title: 'Notas de campo', search: 'Buscar por título, lugar o tema…', searchLabel: 'Buscar en las notas de campo',
      sort: 'Ordenar', newest: 'Más recientes', oldest: 'Más antiguas', az: 'A–Z por título', language: 'Idioma',
      empty: 'La primera nota de campo aparecerá aquí.', none: 'Ninguna nota coincide con tu búsqueda.',
      one: '1 nota', many: '{n} notas', back: 'Todas las notas de campo', by: 'Por {name}',
      intro: [
        'Notas de campo es una columna editada por William Pan, fundador de GenGaia. Desde una mirada filosófica, explora cómo los sistemas humanísticos se entrelazan con el mundo que nos rodea, desde la tecnología y el medio ambiente hasta la guerra y la paz, la geopolítica y las relaciones internacionales.',
        'Las notas de campo son lo que la gente escribe cuando se detiene y presta atención a su entorno, para observar, medir, registrar y reflexionar. Se escriben casi desde que existe la escritura. Hace más de 4500 años, un jefe de cuadrilla egipcio llamado Merer anotó los viajes de su equipo para transportar piedra destinada a la Gran Pirámide. En Babilonia, los escribas registraban las estrellas, el tiempo, el río y el precio de la cebada, todo junto. En la isla de Lesbos, el filósofo Aristóteles estudió las criaturas de una laguna y escribió lo que encontró. Cada uno a su manera, todos se hacían la misma pregunta: ¿qué hay ahí fuera, en el mundo?',
        'Hoy la gente sigue haciéndosela. Una bióloga registra cómo se mueve un animal. Un arqueólogo dibuja lo que sale de la tierra. Una etnógrafa describe cómo vive una comunidad. Un filósofo atrapa un pensamiento antes de que se escape.',
        'Aquí, el campo es todo lo que hay en el ancho mundo. La columna entra en él con trabajo práctico y observación atenta: documenta lo que ocurre, pregunta por qué y analiza qué significa para nuestra manera de vivir juntos en este planeta. Cada texto es una nota de campo.'
      ]
    },
    fr: {
      contents: 'Sommaire',
      cover: 'Couverture',
      page: 'page {n} sur {all}',
      previous: 'Page précédente',
      next: 'Page suivante',
      cite: 'Citer ce texte',
      citeStyle: 'Style de citation',
      copy: 'Copier',
      copied: 'Copié',
      comments: 'Commentaires',
      commentsNone: 'Pas encore de commentaire. Le vôtre peut être le premier.',
      commentsWait: 'Chargement des commentaires.',
      commentsFailed: 'Les commentaires n’ont pas pu être chargés.',
      commentName: 'Prénom ou surnom',
      commentText: 'Votre commentaire',
      commentNameMissing: 'Écrivez un prénom ou un surnom.',
      commentTextMissing: 'Écrivez votre commentaire.',
      commentSend: 'Envoyer le commentaire',
      commentRule: 'Tout le monde pourra lire votre commentaire ici. N’écrivez pas de nom de famille, d’adresse ni rien de privé.',
      commentSending: 'Envoi en cours.',
      commentDone: 'Merci. Votre commentaire est maintenant sur la page.',
      commentWaits: 'Merci. Nous lirons votre commentaire avant qu’il paraisse ici.',
      commentFailed: 'Cela n’a pas fonctionné. Réessayez, ou écrivez à gengaia.org@gmail.com.',
      commentMail: 'Votre application de messagerie devrait s’ouvrir, avec le commentaire prêt. Appuyez sur envoyer. Si rien ne s’ouvre, écrivez à gengaia.org@gmail.com.',
      title: 'Notes de terrain', search: 'Chercher un titre, un lieu ou un thème…', searchLabel: 'Chercher dans les notes de terrain',
      sort: 'Trier', newest: 'Plus récentes', oldest: 'Plus anciennes', az: 'A–Z par titre', language: 'Langue',
      empty: 'La première note de terrain paraîtra ici.', none: 'Aucune note ne correspond à votre recherche.',
      one: '1 note', many: '{n} notes', back: 'Toutes les notes de terrain', by: 'Par {name}',
      intro: [
        'Notes de terrain est une chronique dirigée par William Pan, à l’origine de GenGaia. À travers un regard philosophique, elle explore la façon dont les systèmes humanistes s’entremêlent au monde qui nous entoure, de la technologie et de l’environnement à la guerre et à la paix, à la géopolitique et aux relations internationales.',
        'Les notes de terrain, c’est ce que l’on écrit quand on s’arrête pour prêter attention à ce qui nous entoure : observer, mesurer, consigner, réfléchir. On en écrit depuis presque aussi longtemps que l’écriture existe. Il y a plus de 4 500 ans, un chef d’équipe égyptien nommé Merer a consigné les voyages de ses hommes, qui transportaient de la pierre pour la Grande Pyramide. À Babylone, les scribes notaient côte à côte les étoiles, le temps, le fleuve et le prix de l’orge. Sur l’île de Lesbos, le philosophe Aristote a étudié les créatures d’une lagune et noté ce qu’il y trouvait. Chacun à sa manière, tous posaient la même question : qu’y a-t-il là, dehors, dans le monde ?',
        'Aujourd’hui, on la pose encore. Une biologiste note comment un animal se déplace. Un archéologue dessine ce qui sort de terre. Une ethnographe décrit la vie d’une communauté. Un philosophe saisit une pensée avant qu’elle ne s’échappe.',
        'Ici, le terrain, c’est tout ce qui existe dans le vaste monde. La chronique y entre par la pratique et l’observation attentive : elle documente ce qui se passe, demande pourquoi, et analyse ce que cela signifie pour notre façon de vivre ensemble sur cette planète. Chaque texte est une note de terrain.'
      ]
    },
    ar: {
      contents: 'المحتويات',
      cover: 'الغلاف',
      page: 'صفحة {n} من {all}',
      previous: 'الصفحة السابقة',
      next: 'الصفحة التالية',
      cite: 'الاقتباس من هذا النص',
      citeStyle: 'أسلوب الاقتباس',
      copy: 'نسخ',
      copied: 'تم النسخ',
      comments: 'التعليقات',
      commentsNone: 'لا توجد تعليقات بعد. يمكن أن يكون تعليقك الأول.',
      commentsWait: 'جارٍ تحميل التعليقات.',
      commentsFailed: 'تعذّر تحميل التعليقات.',
      commentName: 'الاسم الأول أو اسم مستعار',
      commentText: 'تعليقك',
      commentNameMissing: 'اكتب اسماً أول أو اسماً مستعاراً.',
      commentTextMissing: 'اكتب تعليقك.',
      commentSend: 'إرسال التعليق',
      commentRule: 'سيتمكن الجميع من قراءة تعليقك هنا. من فضلك لا تكتب اسم العائلة أو العنوان أو أي شيء خاص.',
      commentSending: 'جارٍ الإرسال.',
      commentDone: 'شكراً لك. تعليقك ظاهر الآن على الصفحة.',
      commentWaits: 'شكراً لك. سنقرأ تعليقك قبل أن يظهر هنا.',
      commentFailed: 'لم ينجح الأمر. حاول مرة أخرى، أو اكتب إلى gengaia.org@gmail.com.',
      commentMail: 'من المفترض أن يفتح تطبيق البريد الآن وفيه تعليقك جاهزاً. اضغط إرسال هناك. إذا لم يفتح شيء، اكتب إلى gengaia.org@gmail.com.',
      title: 'ملاحظات ميدانية', search: 'ابحث عن عنوان أو مكان أو موضوع…', searchLabel: 'البحث في الملاحظات الميدانية',
      sort: 'الترتيب', newest: 'الأحدث أولاً', oldest: 'الأقدم أولاً', az: 'حسب العنوان', language: 'اللغة',
      empty: 'ستظهر هنا أول ملاحظة من الميدان.', none: 'لا توجد ملاحظة تطابق بحثك.',
      one: 'ملاحظة واحدة', many: 'عدد الملاحظات: {n}', back: 'كل الملاحظات الميدانية', by: 'بقلم {name}',
      intro: [
        '«ملاحظات ميدانية» زاوية يحرّرها ويليام بان (William Pan)، مؤسس GenGaia. ومن خلال نظرة فلسفية، تستكشف كيف تتشابك المنظومات الإنسانية مع العالم من حولنا، من التكنولوجيا والبيئة إلى الحرب والسلام والجغرافيا السياسية والعلاقات الدولية.',
        'الملاحظات الميدانية هي ما يكتبه الناس حين يتوقفون وينتبهون إلى ما يحيط بهم، ليراقبوا ويقيسوا ويسجّلوا ويتأملوا. وقد كتبها الناس منذ أن عرفوا الكتابة تقريباً. فقبل أكثر من 4500 عام، دوّن رئيس فريق عمل مصري اسمه ميرر رحلات فريقه لنقل الحجارة إلى الهرم الأكبر. وفي بابل، سجّل الكتبة النجوم والطقس والنهر وسعر الشعير جنباً إلى جنب. وفي جزيرة ليسبوس، درس الفيلسوف أرسطو كائنات إحدى البحيرات الشاطئية وكتب ما وجده. كان كلٌّ منهم، بطريقته، يطرح السؤال نفسه: ماذا يوجد هناك في العالم؟',
        'وما زال الناس يطرحونه اليوم. عالِم أحياء يسجّل كيف يتحرك حيوان. وعالِمة آثار ترسم ما يخرج من الأرض. وباحث إثنوغرافي يكتب كيف يعيش مجتمع ما. وفيلسوفة تلتقط فكرة قبل أن تفلت منها.',
        'الميدان هنا هو كل ما في هذا العالم الواسع. تدخله هذه الزاوية بالعمل المباشر والملاحظة الدقيقة، فتوثّق ما يحدث، وتسأل لماذا، وتحلّل ما يعنيه ذلك لطريقة عيشنا معاً على هذا الكوكب. وكل مقالة هي ملاحظة من الميدان.'
      ]
    }
  },

  sessions: {
    en: {
      title: 'Our sessions', search: 'Search sessions…', searchLabel: 'Search our sessions',
      empty: 'The first session will appear here.', none: 'No session matches your search.',
      one: '1 session', many: '{n} sessions', back: 'All sessions'
    },
    zh: {
      title: '我们的活动', search: '搜索活动…', searchLabel: '搜索我们的活动',
      empty: '第一场活动将会出现在这里。', none: '没有找到符合的活动。',
      one: '1 场活动', many: '{n} 场活动', back: '所有活动',
      intro: ['我们将在这里展示 The Circle 的各场活动。']
    },
    es: {
      title: 'Nuestras sesiones', search: 'Buscar sesiones…', searchLabel: 'Buscar en nuestras sesiones',
      empty: 'La primera sesión aparecerá aquí.', none: 'Ninguna sesión coincide con tu búsqueda.',
      one: '1 sesión', many: '{n} sesiones', back: 'Todas las sesiones',
      intro: ['Aquí mostraremos las sesiones de The Circle.']
    },
    fr: {
      title: 'Nos séances', search: 'Chercher une séance…', searchLabel: 'Chercher dans nos séances',
      empty: 'La première séance paraîtra ici.', none: 'Aucune séance ne correspond à votre recherche.',
      one: '1 séance', many: '{n} séances', back: 'Toutes les séances',
      intro: ['C’est ici que nous présenterons les séances de The Circle.']
    },
    ar: {
      title: 'جلساتنا', search: 'ابحث في الجلسات…', searchLabel: 'البحث في جلساتنا',
      empty: 'ستظهر هنا أول جلسة.', none: 'لا توجد جلسة تطابق بحثك.',
      one: 'جلسة واحدة', many: 'عدد الجلسات: {n}', back: 'كل الجلسات',
      intro: ['هنا سنعرض جلسات The Circle.']
    }
  },

  projects: {
    en: {
      title: 'Gaia Repository', search: 'Search projects…', searchLabel: 'Search projects in our Incubator',
      empty: 'The first project will appear here.', none: 'No project matches your search.',
      one: '1 project', many: '{n} projects', back: 'All projects'
    },
    zh: {
      title: 'Gaia 项目库', search: '搜索项目…', searchLabel: '搜索 Incubator 的项目',
      empty: '第一个项目将会出现在这里。', none: '没有找到符合的项目。',
      one: '1 个项目', many: '{n} 个项目', back: '所有项目',
      intro: ['我们将在这里展示学生们开展的研究项目和热爱的项目。']
    },
    es: {
      title: 'Repositorio Gaia', search: 'Buscar proyectos…', searchLabel: 'Buscar proyectos de The Incubator',
      empty: 'El primer proyecto aparecerá aquí.', none: 'Ningún proyecto coincide con tu búsqueda.',
      newest: 'Más recientes', oldest: 'Más antiguos',
      one: '1 proyecto', many: '{n} proyectos', back: 'Todos los proyectos',
      intro: ['Aquí mostraremos los proyectos de investigación y los proyectos personales que realizan nuestros estudiantes.']
    },
    fr: {
      title: 'Répertoire Gaia', search: 'Chercher un projet…', searchLabel: 'Chercher un projet de The Incubator',
      empty: 'Le premier projet paraîtra ici.', none: 'Aucun projet ne correspond à votre recherche.',
      newest: 'Plus récents', oldest: 'Plus anciens',
      one: '1 projet', many: '{n} projets', back: 'Tous les projets',
      intro: ['C’est ici que nous présenterons les projets de recherche et les projets personnels menés par nos élèves.']
    },
    ar: {
      title: 'مستودع Gaia', search: 'ابحث في المشاريع…', searchLabel: 'البحث في مشاريع The Incubator',
      empty: 'سيظهر هنا أول مشروع.', none: 'لا يوجد مشروع يطابق بحثك.',
      one: 'مشروع واحد', many: 'عدد المشاريع: {n}', back: 'كل المشاريع',
      intro: ['هنا سنعرض مشاريع البحث والمشاريع الشخصية التي ينجزها طلابنا.']
    }
  }
};
