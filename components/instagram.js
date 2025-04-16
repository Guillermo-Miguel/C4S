export const simulateInstagramSuggestions = (query) => {
    const users = [
        // Eventos y organizadores
        "eventosmotor",
        "motortecferia",
        "guaridaprojects",
        "dfamilie",
    
        // Influencers y creadores de contenido
        "danifvck_",
        "angel_gaitan_oficial",
        "dani_clos",
        "motortips_",
        "yanidrift",
        "christinegz",
        "javith13",
        "volatadipeluca",
    
        // Comunidades del motor
        "motor_world_girls",
    
        // Otros populares que tenías
        "drift_king",
        "driftlover",
        "drift_andalus",
        "drift.night",
        "drifterspain",
        "driftlife97",
        "drift_lovers_team"
      ];
    return users.filter((user) =>
      user.toLowerCase().includes(query.toLowerCase())
    );
  };
  