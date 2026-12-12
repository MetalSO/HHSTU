export const maps = [
  { id: 'campus', ext: 'png', title: '校园地图', hint: '查看校门、教学楼、宿舍和体育场馆。' },
  {
    id: 'services',
    ext: 'jpg',
    title: '快递与食堂',
    hint: '圆圈标示快递站，方框标示食堂。取件请以快递通知为准。',
  },
  {
    id: 'arrival',
    ext: 'jpg',
    title: '新生路线',
    hint: '红星标示各学部报到处，蓝色箭头标示机动车路线。请以当年迎新通知为准。',
  },
]
export const stations = [
  ['顺丰', '新 19 号宿舍楼东侧'],
  ['邮政、京东、中通、极兔', '体育训练中心南侧'],
  ['圆通', '南一门西侧商业街'],
  ['申通、韵达', '南四环地铁站 C 口附近'],
]

export const groups = [
  {
    title: '入校报到',
    items: [
      {
        id: 'registration',
        question: '到校后，怎么找到自己学部的报到处？',
        answer:
          '打开新生路线图，找到标有学部名称的红星。图书馆广场也标有各部院接待分流处。如果图上找不到自己的学院，可以向现场志愿者询问。',
        link: '查看新生路线',
        path: 'campus/#arrival',
      },
      {
        id: 'driving',
        question: '家人开车送我，从哪个门进？',
        answer:
          '图中标注的报到车辆入口是南一门，蓝色箭头指示行车方向。迎新期间的出入口安排可能调整，出发前请核对当年迎新通知。',
        link: '查看车辆路线',
        path: 'campus/#arrival',
      },
    ],
  },
  {
    title: '校园生活',
    items: [
      {
        id: 'dorm',
        question: '怎么在地图上找到宿舍楼？',
        answer:
          '先核对住宿通知里的完整楼名。新生路线图上有些楼栋的编号相同，例如「1 号宿舍楼」和「新 1 号宿舍楼」，查找时要留意「新」字。',
        link: '查看宿舍楼号',
        path: 'campus/#arrival',
      },
      {
        id: 'dining',
        question: '食堂和快递站在哪里？',
        answer:
          '在「快递与食堂」图里，黑色方框标出食堂，圆圈标出取件点。图下方可以按快递公司查找位置，具体取件地址以收到的通知为准。',
        link: '查看快递与食堂',
        path: 'campus/#services',
      },
      {
        id: 'courses',
        question: '在哪里找课程复习资料？',
        answer: '进入资源中心，选择「毛概」等分类查看文章和附件。也可以直接搜索章节或文件名。',
        link: '进入资源中心',
        path: 'resources/',
      },
    ],
  },
]
