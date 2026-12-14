document.getElementById('genBtn').addEventListener('click', function () {
  var title = document.getElementById('epTitle').value;
  var text = document.getElementById('transcript').value;
  try {
    var res = PodBriefCore.generateShowNotes(text, { title: title });
    document.getElementById('out').textContent = res.markdown;
  } catch (err) {
    document.getElementById('out').textContent = 'Error: ' + err.message;
  }
});
