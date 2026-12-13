// Both chart pages use the same solar calendar and explicit local clock.
function readBirthFields() {
  const get=id=>Number(document.getElementById(id).value);
  return {
    year:get('birthYear'), month:get('birthMonth'), day:get('birthDay'), hour:get('birthHour'),
    gender:document.querySelector('input[name="gender"]:checked').value,
    minute:Number(document.getElementById('birthMinute')?.value||0)
  };
}
(function(){
  const year=document.getElementById('birthYear'), month=document.getElementById('birthMonth');
  const day=document.getElementById('birthDay'), hour=document.getElementById('birthHour');
  function fillDays(){
    const end=new Date(Number(year.value),Number(month.value),0).getDate();
    const prev=Number(day.value)||1;
    day.replaceChildren();
    for(let i=1;i<=end;i++)day.add(new Option(i+' 日',i));
    day.value=Math.min(end,prev);
  }
  for(let y=new Date().getFullYear();y>=1920;y--)year.add(new Option(y+' 年',y));
  for(let m=1;m<=12;m++)month.add(new Option(m+' 月',m));
  year.value=1990;month.value=1;fillDays();
  year.addEventListener('change',fillDays);month.addEventListener('change',fillDays);
  const bazi=!!document.getElementById('birthMinute');
  const clock=n=>String(n).padStart(2,'0');
  for(let h=0;h<=23;h++){
    if(!bazi&&h&&h%2===0)continue;
    const term=h===0?'早子':h===23?'晚子':'子丑寅卯辰巳午未申酉戌亥'[Math.floor((h+1)/2)];
    const text=bazi?clock(h)+' 时 · '+term+'时':term+'时　'+clock(h)+':00 – '+clock(h===0||h===23?h:h+1)+':59';
    hour.add(new Option(text,h));
  }
  hour.value=bazi?12:11;
})();
