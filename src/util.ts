  export const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  export const getScoreColor = (score) => {
    if (score >= 850) return 'text-green-600 bg-green-50';
    if (score >= 750) return 'text-blue-600 bg-blue-50';
    if (score >= 650) return 'text-orange-600 bg-orange-50';
    return 'text-red-600 bg-red-50';
  };