const scenes = {
  studio: ["09:00", "研发工作室", "窗边的研发人员与电脑"],
  machine: ["11:00", "墨鉴工坊", "蓝色机械装置检查传送带上的软件包"],
  school: ["14:00", "午后课堂", "课桌、练习册和窗外的小桥"],
  library: ["16:00", "技术图书馆", "午后在图书馆阅读的年轻人"],
  city: ["17:30", "城市之间", "傍晚的西安街道与建筑"],
  evening: ["18:30", "日落时分", "西安晚霞下的蓝色邮筒"],
};

export function Scene({name}: { name: keyof typeof scenes }) {
  const [time, title, alt] = scenes[name];
  return <figure className={'sketch sketch-' + name}>
    <div className="sketch-page">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={'/pencil/' + name + '.webp'} alt={alt} width="1200" height="800" loading="lazy" decoding="async"/>
      <span className="sun-dust" aria-hidden="true">{Array.from({length:8},(_,i)=>
        <i key={i} style={{left:(12+i*11)+'%',top:(24+i*37%63)+'%',animationDelay:-i*1.4+'s'}}/>)}</span>
      {name==='machine' && <span className="pencil-scan" aria-hidden="true"/>}
    </div>
    <figcaption><time>{time}</time>{title}</figcaption>
  </figure>;
}
